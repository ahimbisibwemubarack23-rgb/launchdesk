import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, FindOptionsWhere, In } from 'typeorm';
import { Opportunity } from './entities/opportunity.entity';
import { Organization } from './entities/organization.entity';
import {
  CreateOpportunityDto,
  UpdateOpportunityDto,
  SearchOpportunityDto,
} from './dto/opportunity.dto';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class OpportunitiesService {
  constructor(
    @InjectRepository(Opportunity)
    private opportunityRepository: Repository<Opportunity>,
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
  ) {}

  // ============================================
  // ORGANIZATION METHODS
  // ============================================

  async createOrganization(createOrgDto: CreateOrganizationDto): Promise<Organization> {
    const slug = slugify(createOrgDto.slug || createOrgDto.name);
    const existingOrg = await this.organizationRepository.findOne({
      where: { slug },
    });

    if (existingOrg) {
      throw new BadRequestException(`Organization with slug "${slug}" already exists`);
    }

    const organization = this.organizationRepository.create({
      ...createOrgDto,
      slug,
    });

    return this.organizationRepository.save(organization);
  }

  async findOrganizations(
    page: number = 1,
    limit: number = 10,
    search?: string,
    country?: string,
    is_verified?: boolean,
  ): Promise<{ data: Organization[]; total: number; page: number; limit: number }> {
    const where: FindOptionsWhere<Organization> = {};

    if (search) {
      where.name = Like(`%${search}%`);
    }

    if (country) {
      where.country = country;
    }

    if (is_verified !== undefined) {
      where.is_verified = is_verified;
    }

    const [data, total] = await this.organizationRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { name: 'ASC' },
      relations: ['opportunities'],
    });

    return { data, total, page, limit };
  }

  async findOrganizationById(id: string): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { id },
      relations: ['opportunities'],
    });

    if (!organization) {
      throw new NotFoundException(`Organization with ID ${id} not found`);
    }

    return organization;
  }

  async findOrganizationBySlug(slug: string): Promise<Organization> {
    const organization = await this.organizationRepository.findOne({
      where: { slug },
      relations: ['opportunities'],
    });

    if (!organization) {
      throw new NotFoundException(`Organization with slug "${slug}" not found`);
    }

    return organization;
  }

  async updateOrganization(
    id: string,
    updateOrgDto: UpdateOrganizationDto,
  ): Promise<Organization> {
    const organization = await this.findOrganizationById(id);

    if (updateOrgDto.slug) {
      updateOrgDto.slug = slugify(updateOrgDto.slug);
      const existingOrg = await this.organizationRepository.findOne({
        where: { slug: updateOrgDto.slug },
      });
      if (existingOrg && existingOrg.id !== id) {
        throw new BadRequestException(
          `Organization with slug "${updateOrgDto.slug}" already exists`,
        );
      }
    }

    Object.assign(organization, updateOrgDto);
    return this.organizationRepository.save(organization);
  }

  async deleteOrganization(id: string): Promise<void> {
    const organization = await this.findOrganizationById(id);
    await this.organizationRepository.softDelete(id);
  }

  // ============================================
  // OPPORTUNITY METHODS
  // ============================================

  async create(createDto: CreateOpportunityDto): Promise<Opportunity> {
    // Verify organization exists
    await this.findOrganizationById(createDto.organization_id);

    // Generate slug if not provided
    const slug = createDto.slug || slugify(createDto.title);
    const existingOpportunity = await this.opportunityRepository.findOne({
      where: { slug },
    });

    if (existingOpportunity) {
      throw new BadRequestException(`Opportunity with slug "${slug}" already exists`);
    }

    const opportunity = this.opportunityRepository.create({
      ...createDto,
      slug,
    });

    return this.opportunityRepository.save(opportunity);
  }

  async findAll(
    searchDto: SearchOpportunityDto,
  ): Promise<{ data: Opportunity[]; total: number; page: number; limit: number }> {
    const {
      search,
      opportunity_type,
      country,
      organization_id,
      deadline_before,
      deadline_after,
      min_funding,
      max_funding,
      is_verified,
      is_featured,
      status,
      page = 1,
      limit = 10,
      sort_by = 'created_at',
      sort_order = 'DESC',
    } = searchDto;

    const where: FindOptionsWhere<Opportunity> = {};

    // Only show published by default for public
    if (!status) {
      where.status = 'published';
    } else {
      where.status = status;
    }

    if (search) {
      where.title = Like(`%${search}%`);
    }

    if (opportunity_type) {
      where.opportunity_type = opportunity_type;
    }

    if (country) {
      where.country = country;
    }

    if (organization_id) {
      where.organization_id = organization_id;
    }

    if (is_verified !== undefined) {
      where.is_verified = is_verified;
    }

    if (is_featured !== undefined) {
      where.is_featured = is_featured;
    }

    // Date filtering
    if (deadline_before || deadline_after) {
      where.deadline = Between(
        deadline_after || new Date(0),
        deadline_before || new Date(9999, 11, 31),
      );
    }

    // Funding range filtering
    if (min_funding !== undefined || max_funding !== undefined) {
      where.funding_amount = Between(
        min_funding || 0,
        max_funding || 999999999,
      );
    }

    const [data, total] = await this.opportunityRepository.findAndCount({
      where,
      relations: ['organization'],
      skip: (page - 1) * limit,
      take: limit,
      order: {
        [sort_by]: sort_order,
      },
    });

    return { data, total, page, limit };
  }

  async findPublished(
    searchDto: SearchOpportunityDto,
  ): Promise<{ data: Opportunity[]; total: number; page: number; limit: number }> {
    return this.findAll({
      ...searchDto,
      status: 'published',
      is_verified: true,
    });
  }

  async findById(id: string): Promise<Opportunity> {
    const opportunity = await this.opportunityRepository.findOne({
      where: { id },
      relations: ['organization'],
    });

    if (!opportunity) {
      throw new NotFoundException(`Opportunity with ID ${id} not found`);
    }

    return opportunity;
  }

  async findBySlug(slug: string): Promise<Opportunity> {
    const opportunity = await this.opportunityRepository.findOne({
      where: { slug },
      relations: ['organization'],
    });

    if (!opportunity) {
      throw new NotFoundException(`Opportunity with slug "${slug}" not found`);
    }

    return opportunity;
  }

  async findByOrganizationId(
    organizationId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: Opportunity[]; total: number; page: number; limit: number }> {
    const [data, total] = await this.opportunityRepository.findAndCount({
      where: { organization_id: organizationId },
      relations: ['organization'],
      skip: (page - 1) * limit,
      take: limit,
      order: { created_at: 'DESC' },
    });

    return { data, total, page, limit };
  }

  async findExpiringSoon(days: number = 30): Promise<Opportunity[]> {
    const now = new Date();
    const future = new Date();
    future.setDate(future.getDate() + days);

    return this.opportunityRepository.find({
      where: {
        deadline: Between(now, future),
        status: 'published',
        is_verified: true,
        is_archived: false,
      },
      relations: ['organization'],
      order: { deadline: 'ASC' },
      take: 50,
    });
  }

  async update(id: string, updateDto: UpdateOpportunityDto): Promise<Opportunity> {
    const opportunity = await this.findById(id);

    // If organization_id is being updated, verify it exists
    if (updateDto.organization_id) {
      await this.findOrganizationById(updateDto.organization_id);
    }

    // If slug is being updated, check uniqueness
    if (updateDto.slug) {
      updateDto.slug = slugify(updateDto.slug);
      const existingOpportunity = await this.opportunityRepository.findOne({
        where: { slug: updateDto.slug },
      });
      if (existingOpportunity && existingOpportunity.id !== id) {
        throw new BadRequestException(
          `Opportunity with slug "${updateDto.slug}" already exists`,
        );
      }
    }

    // If status is being changed to published, set published_at
    if (updateDto.status === 'published' && opportunity.status !== 'published') {
      updateDto.published_at = new Date();
    }

    Object.assign(opportunity, updateDto);
    return this.opportunityRepository.save(opportunity);
  }

  async incrementView(id: string): Promise<void> {
    await this.opportunityRepository.increment({ id }, 'views', 1);
  }

  async incrementClick(id: string): Promise<void> {
    await this.opportunityRepository.increment({ id }, 'clicks', 1);
  }

  async incrementSave(id: string): Promise<void> {
    await this.opportunityRepository.increment({ id }, 'saves', 1);
  }

  async incrementApplication(id: string): Promise<void> {
    await this.opportunityRepository.increment({ id }, 'applications', 1);
  }

  async archive(id: string): Promise<Opportunity> {
    const opportunity = await this.findById(id);
    opportunity.is_archived = true;
    opportunity.archived_at = new Date();
    opportunity.status = 'archived';
    return this.opportunityRepository.save(opportunity);
  }

  async delete(id: string): Promise<void> {
    const opportunity = await this.findById(id);
    await this.opportunityRepository.softDelete(id);
  }

  async getStats(): Promise<{
    total: number;
    published: number;
    pending: number;
    draft: number;
    archived: number;
    verified: number;
    featured: number;
    types: { type: string; count: number }[];
    countries: { country: string; count: number }[];
  }> {
    const total = await this.opportunityRepository.count();
    const published = await this.opportunityRepository.count({
      where: { status: 'published' },
    });
    const pending = await this.opportunityRepository.count({
      where: { status: 'pending_review' },
    });
    const draft = await this.opportunityRepository.count({
      where: { status: 'draft' },
    });
    const archived = await this.opportunityRepository.count({
      where: { status: 'archived' },
    });
    const verified = await this.opportunityRepository.count({
      where: { is_verified: true },
    });
    const featured = await this.opportunityRepository.count({
      where: { is_featured: true },
    });

    const types = await this.opportunityRepository
      .createQueryBuilder('opportunity')
      .select('opportunity.opportunity_type, COUNT(*) as count')
      .groupBy('opportunity.opportunity_type')
      .getRawMany();

    const countries = await this.opportunityRepository
      .createQueryBuilder('opportunity')
      .select('opportunity.country, COUNT(*) as count')
      .where('opportunity.country IS NOT NULL')
      .groupBy('opportunity.country')
      .orderBy('count', 'DESC')
      .limit(20)
      .getRawMany();

    return {
      total,
      published,
      pending,
      draft,
      archived,
      verified,
      featured,
      types: types.map((t) => ({
        type: t.opportunity_type,
        count: parseInt(t.count, 10),
      })),
      countries: countries.map((c) => ({
        country: c.country || 'Unknown',
        count: parseInt(c.count, 10),
      })),
    };
  }
}