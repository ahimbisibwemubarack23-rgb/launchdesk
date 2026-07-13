import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Opportunity } from '../entities/opportunity.entity';
import { EmailService } from '../../../email/email.service';
import { ContentService } from '../../content/content.service';
import { slugify } from '../../../common/utils/slugify.util';

@Injectable()
export class OpportunityReviewService {
  private readonly logger = new Logger(OpportunityReviewService.name);

  constructor(
    @InjectRepository(Opportunity)
    private opportunityRepository: Repository<Opportunity>,
    private emailService: EmailService,
    private contentService: ContentService,
  ) {}

  // ============================================
  // GET PENDING OPPORTUNITIES FOR REVIEW
  // ============================================

  async getPendingReviews(
    page: number = 1,
    limit: number = 20
  ): Promise<{ data: Opportunity[]; total: number; page: number; limit: number }> {
    const [data, total] = await this.opportunityRepository.findAndCount({
      where: { 
        status: 'draft',
        verification_status: 'pending',
      },
      relations: ['organization'],
      order: { created_at: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Generate previews and recommendations for each
    for (const opportunity of data) {
      (opportunity as any).preview = this.generatePreview(opportunity);
      (opportunity as any).recommendations = await this.generateRecommendations(opportunity);
    }

    return { data, total, page, limit };
  }

  private generatePreview(opportunity: Opportunity): any {
    return {
      title: opportunity.title,
      summary: opportunity.ai_summary || opportunity.summary,
      organization: opportunity.organization?.name || 'Unknown',
      deadline: opportunity.deadline,
      funding: opportunity.funding_amount,
      type: opportunity.opportunity_type,
      country: opportunity.country,
      seo_ready: {
        title: opportunity.seo_title,
        description: opportunity.meta_description,
      },
    };
  }

  private async generateRecommendations(opportunity: Opportunity): Promise<any> {
    const recommendations = {
      related_articles: [],
      related_tools: [],
      related_opportunities: [],
      suggested_categories: [],
    };

    // Suggest categories based on content
    const content = `${opportunity.title} ${opportunity.summary} ${opportunity.description || ''}`.toLowerCase();
    
    const categoryKeywords = {
      'Grants': ['grant', 'funding', 'award', 'proposal'],
      'Scholarships': ['scholarship', 'study', 'education', 'tuition'],
      'Fellowships': ['fellowship', 'research', 'academic', 'postdoc'],
      'Jobs': ['job', 'career', 'position', 'employment'],
      'Internships': ['internship', 'trainee', 'apprentice'],
      'Competitions': ['competition', 'challenge', 'prize', 'contest'],
      'Accelerators': ['accelerator', 'incubator', 'startup', 'venture'],
    };

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(k => content.includes(k))) {
        recommendations.suggested_categories.push(category);
      }
    }

    // Find similar opportunities
    const similar = await this.opportunityRepository.find({
      where: {
        status: 'published',
        opportunity_type: opportunity.opportunity_type,
      },
      take: 3,
      order: { created_at: 'DESC' },
    });
    recommendations.related_opportunities = similar.map(o => ({
      id: o.id,
      title: o.title,
      slug: o.slug,
    }));

    return recommendations;
  }

  // ============================================
  // PUBLISH AN OPPORTUNITY
  // ============================================

  async publishOpportunity(
    id: string,
    editorId: string,
    changes?: Partial<Opportunity>
  ): Promise<Opportunity> {
    const opportunity = await this.opportunityRepository.findOne({
      where: { id },
      relations: ['organization'],
    });

    if (!opportunity) {
      throw new Error(`Opportunity with ID ${id} not found`);
    }

    // Apply any changes from the editor
    if (changes) {
      Object.assign(opportunity, changes);
    }

    // Update status to published
    opportunity.status = 'published';
    opportunity.verification_status = 'verified';
    opportunity.is_verified = true;
    opportunity.editor_id = editorId;
    opportunity.published_at = new Date();
    opportunity.review_notes = changes?.review_notes || null;

    // Ensure SEO fields are populated
    if (!opportunity.seo_title) {
      opportunity.seo_title = `${opportunity.title} | LaunchDesk`;
    }
    if (!opportunity.meta_description) {
      opportunity.meta_description = (opportunity.ai_summary || opportunity.summary).substring(0, 160);
    }

    await this.opportunityRepository.save(opportunity);

    // Auto-generate a blog article from the opportunity
    await this.createBlogArticleFromOpportunity(opportunity);

    // Send notification to subscribers (background job)
    await this.notifySubscribers(opportunity);

    this.logger.log(`✅ Published opportunity: "${opportunity.title}" by editor ${editorId}`);

    return opportunity;
  }

  // ============================================
  // REJECT AN OPPORTUNITY
  // ============================================

  async rejectOpportunity(id: string, editorId: string, reason: string): Promise<{ success: boolean }> {
    const opportunity = await this.opportunityRepository.findOne({
      where: { id },
    });

    if (!opportunity) {
      throw new Error(`Opportunity with ID ${id} not found`);
    }

    opportunity.status = 'draft';
    opportunity.verification_status = 'rejected';
    opportunity.review_notes = reason;
    opportunity.editor_id = editorId;

    await this.opportunityRepository.save(opportunity);

    this.logger.log(`❌ Rejected opportunity: "${opportunity.title}" - Reason: ${reason}`);

    return { success: true };
  }

  // ============================================
  // AUTO-GENERATE BLOG POST FROM OPPORTUNITY
  // ============================================

  private async createBlogArticleFromOpportunity(opportunity: Opportunity): Promise<void> {
    try {
      const title = `${opportunity.title}: A Complete Guide`;
      const slug = `${opportunity.slug}-guide`;

      // Generate content from opportunity data
      const content = this.generateBlogContent(opportunity);

      // Find or create category
      const categoryName = opportunity.opportunity_type || 'Opportunities';
      const categorySlug = slugify(categoryName);

      // Check if category exists
      const categories = await this.contentService.findAllCategories();
      let category = categories.find(c => c.name === categoryName);

      if (!category) {
        // Create a new category
        category = await this.contentService.createCategory({
          name: categoryName,
          slug: categorySlug,
          description: `Articles about ${categoryName}`,
        });
      }

      // Create the article
      const article = await this.contentService.create({
        title: title,
        slug: slug,
        excerpt: opportunity.ai_summary || opportunity.summary,
        content: content,
        category_id: category.id,
        status: 'draft', // Draft for editorial review
        is_featured: opportunity.is_featured || false,
        is_evergreen: false,
        seo_title: `${title} | LaunchDesk`,
        meta_description: (opportunity.ai_summary || opportunity.summary).substring(0, 160),
        keywords: opportunity.keywords || [],
      });

      this.logger.log(`📝 Auto-generated blog article: "${title}" (ID: ${article.id})`);

    } catch (error) {
      this.logger.error('Failed to generate blog article:', error.message);
    }
  }

  private generateBlogContent(opportunity: Opportunity): string {
    const deadlineText = opportunity.deadline ? 
      `<p><strong>Deadline:</strong> ${new Date(opportunity.deadline).toLocaleDateString()}</p>` : '';
    const fundingText = opportunity.funding_amount ? 
      `<p><strong>Funding:</strong> ${opportunity.currency || 'USD'} ${opportunity.funding_amount}</p>` : '';

    return `
      <h2>About ${opportunity.title}</h2>
      ${opportunity.description ? `<p>${opportunity.description}</p>` : `<p>${opportunity.summary}</p>`}

      <h2>Key Details</h2>
      <ul>
        <li><strong>Organization:</strong> ${opportunity.organization?.name || 'Not specified'}</li>
        <li><strong>Type:</strong> ${opportunity.opportunity_type}</li>
        ${opportunity.country ? `<li><strong>Country:</strong> ${opportunity.country}</li>` : ''}
        ${deadlineText ? `<li>${deadlineText}</li>` : ''}
        ${fundingText ? `<li>${fundingText}</li>` : ''}
        ${opportunity.duration ? `<li><strong>Duration:</strong> ${opportunity.duration}</li>` : ''}
      </ul>

      <h2>Eligibility</h2>
      <p>${opportunity.eligibility || 'Please refer to the official source for eligibility requirements.'}</p>

      <h2>How to Apply</h2>
      <p>${opportunity.application_process || 'Please visit the official website for application instructions.'}</p>

      <h2>Important Links</h2>
      <ul>
        <li><a href="${opportunity.official_url}" target="_blank" rel="noopener noreferrer">Official Source</a></li>
        ${opportunity.application_url ? `<li><a href="${opportunity.application_url}" target="_blank" rel="noopener noreferrer">Application Link</a></li>` : ''}
      </ul>

      <h2>AI-Generated Summary</h2>
      <p>${opportunity.ai_summary || 'No AI summary available.'}</p>

      <hr />
      <p><em>This article was automatically generated from an opportunity listing. Please verify all details with the official source.</em></p>
    `;
  }

  // ============================================
  // NOTIFY SUBSCRIBERS
  // ============================================

  private async notifySubscribers(opportunity: Opportunity): Promise<void> {
    try {
      // In production, this would send emails to subscribers
      this.logger.log(`📧 Would send notifications for: "${opportunity.title}"`);
      
      // Implementation would fetch subscribers and send emails
      // await this.emailService.sendOpportunityAlert(subscriber.email, opportunity);
    } catch (error) {
      this.logger.error('Failed to send subscriber notifications:', error.message);
    }
  }

  // ============================================
  // BULK OPERATIONS
  // ============================================

  async publishMultiple(ids: string[], editorId: string): Promise<{ success: string[]; failed: string[] }> {
    const results = { success: [], failed: [] };

    for (const id of ids) {
      try {
        await this.publishOpportunity(id, editorId);
        results.success.push(id);
      } catch (error) {
        results.failed.push(id);
        this.logger.error(`Failed to publish ${id}:`, error.message);
      }
    }

    return results;
  }

  async rejectMultiple(ids: string[], editorId: string, reason: string): Promise<{ success: string[]; failed: string[] }> {
    const results = { success: [], failed: [] };

    for (const id of ids) {
      try {
        await this.rejectOpportunity(id, editorId, reason);
        results.success.push(id);
      } catch (error) {
        results.failed.push(id);
        this.logger.error(`Failed to reject ${id}:`, error.message);
      }
    }

    return results;
  }

  // ============================================
  // GET REVIEW STATISTICS
  // ============================================

  async getReviewStats(): Promise<{
    pending: number;
    published_today: number;
    published_total: number;
    rejected: number;
    categories: { type: string; count: number }[];
  }> {
    const pending = await this.opportunityRepository.count({
      where: { status: 'draft', verification_status: 'pending' },
    });

    const publishedTotal = await this.opportunityRepository.count({
      where: { status: 'published', is_verified: true },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const publishedToday = await this.opportunityRepository.count({
      where: { 
        status: 'published',
        published_at: { 
          $gte: today,
        } as any,
      },
    });

    const rejected = await this.opportunityRepository.count({
      where: { verification_status: 'rejected' },
    });

    const categories = await this.opportunityRepository
      .createQueryBuilder('opportunity')
      .select('opportunity.opportunity_type, COUNT(*) as count')
      .where('opportunity.status = :status', { status: 'published' })
      .groupBy('opportunity.opportunity_type')
      .getRawMany();

    return {
      pending,
      published_today: publishedToday,
      published_total: publishedTotal,
      rejected,
      categories: categories.map(c => ({
        type: c.opportunity_type,
        count: parseInt(c.count, 10),
      })),
    };
  }
}