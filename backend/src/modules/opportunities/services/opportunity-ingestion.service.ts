import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Opportunity } from '../entities/opportunity.entity';
import { Organization } from '../entities/organization.entity';
import { slugify } from '../../../common/utils/slugify.util';
import * as axios from 'axios';
import * as cheerio from 'cheerio';
import * as RSSParser from 'rss-parser';

// Local AI Integration (Using Transformers.js or local model)
// Since we're using Node.js backend, we'll use a template-based approach
// with an option to integrate with Ollama or local models

interface RawOpportunity {
  title: string;
  description: string;
  organization: string;
  opportunity_type: string;
  country?: string;
  deadline?: string;
  funding_amount?: string;
  official_url: string;
  source: string;
  source_url: string;
}

@Injectable()
export class OpportunityIngestionService {
  private readonly logger = new Logger(OpportunityIngestionService.name);
  private rssParser: RSSParser;

  constructor(
    @InjectRepository(Opportunity)
    private opportunityRepository: Repository<Opportunity>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
  ) {
    this.rssParser = new RSSParser();
  }

  // ============================================
  // CRON JOB: Auto-ingest opportunities every 6 hours
  // ============================================
  @Cron(CronExpression.EVERY_6_HOURS)
  async autoIngestOpportunities() {
    this.logger.log('Starting automatic opportunity ingestion...');
    
    const sources = [
      this.fetchGrantsGov(),
      this.fetchGoogleResearch(),
      this.fetchGatesFoundation(),
      this.fetchUNDP(),
      this.fetchEUFunding(),
      this.fetchWorldBank(),
      this.fetchUNESCO(),
    ];

    const allOpportunities = await Promise.all(sources);
    const flattened = allOpportunities.flat();

    for (const raw of flattened) {
      await this.processRawOpportunity(raw);
    }

    this.logger.log(`Processed ${flattened.length} opportunities from RSS feeds`);
  }

  // ============================================
  // INDIVIDUAL SOURCE FETCHERS
  // ============================================

  private async fetchGrantsGov(): Promise<RawOpportunity[]> {
    try {
      // Using Grants.gov RSS feed
      const response = await axios.default.get(
        'https://www.grants.gov/grantsws/rest/opportunity/search?keyword=&startRecord=0&rows=10'
      );
      const data = response.data;
      
      return data.opportunities.map((opp: any) => ({
        title: opp.opportunityTitle,
        description: opp.opportunityDescription || opp.opportunityTitle,
        organization: opp.agencyName || 'US Government',
        opportunity_type: 'Grant',
        country: 'USA',
        deadline: opp.closeDate || opp.deadline,
        funding_amount: opp.estimatedTotalProgramFunding,
        official_url: `https://www.grants.gov/opportunities/${opp.opportunityId}`,
        source: 'Grants.gov',
        source_url: 'https://www.grants.gov',
      }));
    } catch (error) {
      this.logger.error('Failed to fetch Grants.gov:', error.message);
      return [];
    }
  }

  private async fetchGoogleResearch(): Promise<RawOpportunity[]> {
    try {
      // Google Research Fellowship - using RSS feed
      const feed = await this.rssParser.parseURL(
        'https://research.google/blog/feed/'
      );
      
      return feed.items.slice(0, 5).map((item: any) => ({
        title: item.title,
        description: item.content || item.summary || item.title,
        organization: 'Google Research',
        opportunity_type: 'Fellowship',
        country: 'Various',
        deadline: null,
        funding_amount: null,
        official_url: item.link,
        source: 'Google Research',
        source_url: 'https://research.google',
      }));
    } catch (error) {
      this.logger.error('Failed to fetch Google Research:', error.message);
      return [];
    }
  }

  private async fetchGatesFoundation(): Promise<RawOpportunity[]> {
    try {
      const response = await axios.default.get(
        'https://www.gatesfoundation.org/ideas/rss'
      );
      const feed = await this.rssParser.parseString(response.data);
      
      return feed.items.slice(0, 5).map((item: any) => ({
        title: item.title,
        description: item.content || item.summary || item.title,
        organization: 'Bill & Melinda Gates Foundation',
        opportunity_type: 'Grant',
        country: 'Various',
        deadline: null,
        funding_amount: null,
        official_url: item.link,
        source: 'Gates Foundation',
        source_url: 'https://www.gatesfoundation.org',
      }));
    } catch (error) {
      this.logger.error('Failed to fetch Gates Foundation:', error.message);
      return [];
    }
  }

  private async fetchUNDP(): Promise<RawOpportunity[]> {
    try {
      const response = await axios.default.get(
        'https://www.undp.org/rss.xml'
      );
      const feed = await this.rssParser.parseString(response.data);
      
      return feed.items.slice(0, 5).map((item: any) => ({
        title: item.title,
        description: item.content || item.summary || item.title,
        organization: 'UNDP',
        opportunity_type: 'Funding',
        country: 'Various',
        deadline: null,
        funding_amount: null,
        official_url: item.link,
        source: 'UNDP',
        source_url: 'https://www.undp.org',
      }));
    } catch (error) {
      this.logger.error('Failed to fetch UNDP:', error.message);
      return [];
    }
  }

  private async fetchEUFunding(): Promise<RawOpportunity[]> {
    try {
      const response = await axios.default.get(
        'https://ec.europa.eu/info/funding-tenders/opportunities/portal/rss'
      );
      const feed = await this.rssParser.parseString(response.data);
      
      return feed.items.slice(0, 5).map((item: any) => ({
        title: item.title,
        description: item.content || item.summary || item.title,
        organization: 'European Union',
        opportunity_type: 'Grant',
        country: 'Europe',
        deadline: null,
        funding_amount: null,
        official_url: item.link,
        source: 'EU Funding',
        source_url: 'https://ec.europa.eu',
      }));
    } catch (error) {
      this.logger.error('Failed to fetch EU Funding:', error.message);
      return [];
    }
  }

  private async fetchWorldBank(): Promise<RawOpportunity[]> {
    try {
      const response = await axios.default.get(
        'https://www.worldbank.org/en/rss/opportunities'
      );
      const feed = await this.rssParser.parseString(response.data);
      
      return feed.items.slice(0, 5).map((item: any) => ({
        title: item.title,
        description: item.content || item.summary || item.title,
        organization: 'World Bank',
        opportunity_type: 'Funding',
        country: 'Various',
        deadline: null,
        funding_amount: null,
        official_url: item.link,
        source: 'World Bank',
        source_url: 'https://www.worldbank.org',
      }));
    } catch (error) {
      this.logger.error('Failed to fetch World Bank:', error.message);
      return [];
    }
  }

  private async fetchUNESCO(): Promise<RawOpportunity[]> {
    try {
      const response = await axios.default.get(
        'https://en.unesco.org/rss/news.xml'
      );
      const feed = await this.rssParser.parseString(response.data);
      
      return feed.items.slice(0, 5).map((item: any) => ({
        title: item.title,
        description: item.content || item.summary || item.title,
        organization: 'UNESCO',
        opportunity_type: 'Scholarship',
        country: 'Various',
        deadline: null,
        funding_amount: null,
        official_url: item.link,
        source: 'UNESCO',
        source_url: 'https://en.unesco.org',
      }));
    } catch (error) {
      this.logger.error('Failed to fetch UNESCO:', error.message);
      return [];
    }
  }

  // ============================================
  // AI SUMMARIZATION ENGINE
  // ============================================

  private async generateAISummary(raw: RawOpportunity): Promise<string> {
    // Option 1: Template-based summarization (fallback)
    const templateSummary = this.generateTemplateSummary(raw);
    
    // Option 2: Try to use local AI (Ollama/LLM)
    try {
      const aiSummary = await this.generateLocalAISummary(raw);
      if (aiSummary) {
        return aiSummary;
      }
    } catch (error) {
      this.logger.warn('Local AI failed, using template fallback:', error.message);
    }

    return templateSummary;
  }

  private generateTemplateSummary(raw: RawOpportunity): string {
    const deadlineText = raw.deadline ? `The deadline is ${new Date(raw.deadline).toLocaleDateString()}.` : '';
    const fundingText = raw.funding_amount ? `This opportunity provides ${raw.funding_amount} in funding.` : '';
    
    return `${raw.title}. ${raw.description.substring(0, 200)}${raw.description.length > 200 ? '...' : ''} ${deadlineText} ${fundingText} This is a ${raw.opportunity_type} opportunity from ${raw.organization}.`;
  }

  private async generateLocalAISummary(raw: RawOpportunity): Promise<string | null> {
    // Option A: Use Ollama (if running locally)
    try {
      const response = await axios.default.post('http://localhost:11434/api/generate', {
        model: 'llama3.2:3b',
        prompt: `Summarize this opportunity in 2-3 sentences:

Title: ${raw.title}
Description: ${raw.description.substring(0, 500)}
Organization: ${raw.organization}
Type: ${raw.opportunity_type}
Deadline: ${raw.deadline || 'Not specified'}

Provide a concise summary highlighting the key points, eligibility, and what makes this opportunity valuable.`,
        stream: false,
        temperature: 0.7,
        max_tokens: 200,
      });

      return response.data.response;
    } catch (error) {
      // Option B: Could use Transformers.js via API endpoint
      // Option C: Could use a simple keyword extraction
      this.logger.debug('Ollama not available, using template.');
      return null;
    }
  }

  // ============================================
  // PROCESSOR: Save to Database with AI Summary
  // ============================================

  private async processRawOpportunity(raw: RawOpportunity) {
    try {
      // Check if opportunity already exists
      const existing = await this.opportunityRepository.findOne({
        where: { title: raw.title, organization: { name: raw.organization } as any },
      });

      if (existing) {
        this.logger.debug(`Opportunity "${raw.title}" already exists, skipping...`);
        return;
      }

      // Find or create organization
      let organization = await this.organizationRepository.findOne({
        where: { name: raw.organization },
      });

      if (!organization) {
        organization = this.organizationRepository.create({
          name: raw.organization,
          slug: slugify(raw.organization),
          website: raw.source_url,
          description: `${raw.organization} - Source: ${raw.source}`,
        });
        await this.organizationRepository.save(organization);
      }

      // Generate AI summary
      const aiSummary = await this.generateAISummary(raw);
      
      // Parse deadline
      let deadlineDate = null;
      if (raw.deadline) {
        try {
          deadlineDate = new Date(raw.deadline);
          if (isNaN(deadlineDate.getTime())) {
            deadlineDate = null;
          }
        } catch {
          deadlineDate = null;
        }
      }

      // Parse funding amount
      let fundingAmount = null;
      if (raw.funding_amount) {
        const match = String(raw.funding_amount).match(/[\d,]+/);
        if (match) {
          fundingAmount = parseFloat(match[0].replace(/,/g, ''));
        }
      }

      // Create draft opportunity with AI summary
      const opportunity = this.opportunityRepository.create({
        title: raw.title,
        slug: slugify(raw.title),
        opportunity_type: raw.opportunity_type || 'Other',
        organization_id: organization.id,
        country: raw.country || 'Various',
        deadline: deadlineDate,
        funding_amount: fundingAmount,
        summary: raw.description.substring(0, 500),
        description: raw.description,
        official_url: raw.official_url,
        status: 'draft', // Important: Starts as draft
        verification_status: 'pending',
        is_verified: false,
        is_archived: false,
        // Store AI summary in the AI fields
        ai_summary: aiSummary,
        ai_confidence_score: 0.75,
        ai_processed_at: new Date(),
        ai_model_version: 'template-v1',
        // SEO fields generated from AI summary
        seo_title: `${raw.title} | LaunchDesk`,
        meta_description: aiSummary.substring(0, 160),
        keywords: this.extractKeywords(raw.title, raw.opportunity_type, raw.organization),
      });

      await this.opportunityRepository.save(opportunity);
      this.logger.log(`✨ Saved new draft opportunity: "${raw.title}" with AI summary`);

    } catch (error) {
      this.logger.error(`Failed to process opportunity "${raw.title}":`, error.message);
    }
  }

  private extractKeywords(title: string, type: string, organization: string): string[] {
    const keywords = new Set<string>();
    
    // Split title into words
    const words = title.toLowerCase().split(/\s+/);
    const importantWords = words.filter(w => w.length > 3);
    
    importantWords.forEach(w => keywords.add(w));
    
    // Add type and organization
    if (type) keywords.add(type.toLowerCase());
    if (organization) {
      const orgParts = organization.toLowerCase().split(/\s+/);
      orgParts.forEach(p => {
        if (p.length > 3) keywords.add(p);
      });
    }

    // Add common business keywords
    const businessKeywords = ['grant', 'funding', 'scholarship', 'fellowship', 'opportunity', 'business', 'startup', 'entrepreneur'];
    businessKeywords.forEach(k => {
      if (title.toLowerCase().includes(k)) {
        keywords.add(k);
      }
    });

    return Array.from(keywords).slice(0, 10);
  }

  // ============================================
  // MANUAL INGESTION (For Admin)
  // ============================================

  async ingestFromUrl(sourceUrl: string): Promise<{ success: boolean; message: string }> {
    try {
      const raw = await this.fetchFromUrl(sourceUrl);
      if (raw) {
        await this.processRawOpportunity(raw);
        return { success: true, message: 'Opportunity ingested successfully' };
      }
      return { success: false, message: 'No data found at URL' };
    } catch (error) {
      this.logger.error('Manual ingestion failed:', error.message);
      return { success: false, message: error.message };
    }
  }

  private async fetchFromUrl(url: string): Promise<RawOpportunity | null> {
    try {
      const response = await axios.default.get(url);
      const html = response.data;
      const $ = cheerio.load(html);

      // Try to extract data using common patterns
      const title = $('h1').first().text().trim() || $('title').text().trim();
      const description = $('meta[name="description"]').attr('content') || 
                         $('p').first().text().trim() ||
                         title;

      return {
        title: title || 'Untitled Opportunity',
        description: description || 'No description available',
        organization: $('meta[property="og:site_name"]').attr('content') || 'Unknown',
        opportunity_type: 'Opportunity',
        official_url: url,
        source: 'Manual Entry',
        source_url: url,
      };
    } catch (error) {
      this.logger.error('Failed to fetch from URL:', error.message);
      return null;
    }
  }
}