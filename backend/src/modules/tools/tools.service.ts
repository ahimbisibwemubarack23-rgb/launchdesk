import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere, In } from 'typeorm';
import { Tool } from './entities/tool.entity';
import { ToolCategory } from './entities/tool-category.entity';
import { ToolExecution } from './entities/tool-execution.entity';
import {
  CreateToolDto,
  UpdateToolDto,
  SearchToolDto,
} from './dto/tool.dto';
import { CreateToolCategoryDto, UpdateToolCategoryDto } from './dto/tool-category.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class ToolsService {
  private readonly logger = new Logger(ToolsService.name);

  constructor(
    @InjectRepository(Tool)
    private toolRepository: Repository<Tool>,
    @InjectRepository(ToolCategory)
    private toolCategoryRepository: Repository<ToolCategory>,
    @InjectRepository(ToolExecution)
    private toolExecutionRepository: Repository<ToolExecution>,
  ) {}

  // ============================================
  // TOOL CATEGORY METHODS
  // ============================================

  async createCategory(createDto: CreateToolCategoryDto): Promise<ToolCategory> {
    const slug = slugify(createDto.slug || createDto.name);
    const existingCategory = await this.toolCategoryRepository.findOne({
      where: { slug },
    });

    if (existingCategory) {
      throw new BadRequestException(`Category with slug "${slug}" already exists`);
    }

    const category = this.toolCategoryRepository.create({
      ...createDto,
      slug,
    });

    return this.toolCategoryRepository.save(category);
  }

  async findAllCategories(): Promise<ToolCategory[]> {
    return this.toolCategoryRepository.find({
      order: { sort_order: 'ASC', name: 'ASC' },
    });
  }

  async findCategoryById(id: string): Promise<ToolCategory> {
    const category = await this.toolCategoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async findCategoryBySlug(slug: string): Promise<ToolCategory> {
    const category = await this.toolCategoryRepository.findOne({
      where: { slug },
    });

    if (!category) {
      throw new NotFoundException(`Category with slug "${slug}" not found`);
    }

    return category;
  }

  async updateCategory(
    id: string,
    updateDto: UpdateToolCategoryDto,
  ): Promise<ToolCategory> {
    const category = await this.findCategoryById(id);

    if (updateDto.slug) {
      updateDto.slug = slugify(updateDto.slug);
      const existingCategory = await this.toolCategoryRepository.findOne({
        where: { slug: updateDto.slug },
      });
      if (existingCategory && existingCategory.id !== id) {
        throw new BadRequestException(
          `Category with slug "${updateDto.slug}" already exists`,
        );
      }
    }

    Object.assign(category, updateDto);
    return this.toolCategoryRepository.save(category);
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await this.findCategoryById(id);
    // Check if category has tools
    const toolCount = await this.toolRepository.count({
      where: { category_id: id },
    });

    if (toolCount > 0) {
      throw new BadRequestException(
        `Cannot delete category with ${toolCount} tools. Reassign tools first.`,
      );
    }

    await this.toolCategoryRepository.delete(id);
  }

  // ============================================
  // TOOL METHODS
  // ============================================

  async create(createDto: CreateToolDto): Promise<Tool> {
    // Verify category exists
    await this.findCategoryById(createDto.category_id);

    // Generate slug if not provided
    const slug = createDto.slug || slugify(createDto.name);
    const existingTool = await this.toolRepository.findOne({
      where: { slug },
    });

    if (existingTool) {
      throw new BadRequestException(`Tool with slug "${slug}" already exists`);
    }

    const tool = this.toolRepository.create({
      ...createDto,
      slug,
    });

    return this.toolRepository.save(tool);
  }

  async findAll(
    searchDto: SearchToolDto,
  ): Promise<{ data: Tool[]; total: number; page: number; limit: number }> {
    const {
      search,
      category_id,
      tool_type,
      is_premium,
      is_active,
      difficulty_level,
      page = 1,
      limit = 10,
      sort_by = 'created_at',
      sort_order = 'DESC',
    } = searchDto;

    const where: FindOptionsWhere<Tool> = {};

    if (search) {
      where.name = Like(`%${search}%`);
    }

    if (category_id) {
      where.category_id = category_id;
    }

    if (tool_type) {
      where.tool_type = tool_type;
    }

    if (is_premium !== undefined) {
      where.is_premium = is_premium;
    }

    if (is_active !== undefined) {
      where.is_active = is_active;
    }

    if (difficulty_level) {
      where.difficulty_level = difficulty_level;
    }

    const [data, total] = await this.toolRepository.findAndCount({
      where,
      relations: ['category'],
      skip: (page - 1) * limit,
      take: limit,
      order: {
        [sort_by]: sort_order,
      },
    });

    return { data, total, page, limit };
  }

  async findPublished(
    searchDto: SearchToolDto,
  ): Promise<{ data: Tool[]; total: number; page: number; limit: number }> {
    return this.findAll({
      ...searchDto,
      is_active: true,
    });
  }

  async findById(id: string): Promise<Tool> {
    const tool = await this.toolRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!tool) {
      throw new NotFoundException(`Tool with ID ${id} not found`);
    }

    return tool;
  }

  async findBySlug(slug: string): Promise<Tool> {
    const tool = await this.toolRepository.findOne({
      where: { slug },
      relations: ['category'],
    });

    if (!tool) {
      throw new NotFoundException(`Tool with slug "${slug}" not found`);
    }

    return tool;
  }

  async findByCategory(
    categoryId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: Tool[]; total: number; page: number; limit: number }> {
    await this.findCategoryById(categoryId);

    const [data, total] = await this.toolRepository.findAndCount({
      where: { category_id: categoryId, is_active: true },
      relations: ['category'],
      skip: (page - 1) * limit,
      take: limit,
      order: { usage_count: 'DESC' },
    });

    return { data, total, page, limit };
  }

  async update(id: string, updateDto: UpdateToolDto): Promise<Tool> {
    const tool = await this.findById(id);

    // If category_id is being updated, verify it exists
    if (updateDto.category_id) {
      await this.findCategoryById(updateDto.category_id);
    }

    // If slug is being updated, check uniqueness
    if (updateDto.slug) {
      updateDto.slug = slugify(updateDto.slug);
      const existingTool = await this.toolRepository.findOne({
        where: { slug: updateDto.slug },
      });
      if (existingTool && existingTool.id !== id) {
        throw new BadRequestException(
          `Tool with slug "${updateDto.slug}" already exists`,
        );
      }
    }

    Object.assign(tool, updateDto);
    return this.toolRepository.save(tool);
  }

  async incrementUsage(id: string): Promise<void> {
    await this.toolRepository.increment({ id }, 'usage_count', 1);
  }

  async rateTool(id: string, rating: number): Promise<Tool> {
    const tool = await this.findById(id);

    if (rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    const totalRating = tool.rating * tool.rating_count + rating;
    tool.rating_count += 1;
    tool.rating = totalRating / tool.rating_count;

    return this.toolRepository.save(tool);
  }

  async getPopularTools(limit: number = 10): Promise<Tool[]> {
    return this.toolRepository.find({
      where: { is_active: true },
      relations: ['category'],
      order: { usage_count: 'DESC' },
      take: limit,
    });
  }

  async getRecommendedTools(toolId: string, limit: number = 5): Promise<Tool[]> {
    const tool = await this.findById(toolId);

    // Get tools in same category
    const relatedTools = await this.toolRepository.find({
      where: {
        category_id: tool.category_id,
        is_active: true,
        id: In(tool.related_tools || []),
      },
      relations: ['category'],
      take: limit,
    });

    if (relatedTools.length < limit) {
      // Get other popular tools as fallback
      const moreTools = await this.toolRepository.find({
        where: {
          is_active: true,
          id: In([...(tool.related_tools || []), tool.id]),
        },
        relations: ['category'],
        order: { usage_count: 'DESC' },
        take: limit - relatedTools.length,
      });
      relatedTools.push(...moreTools);
    }

    return relatedTools.slice(0, limit);
  }

  async delete(id: string): Promise<void> {
    const tool = await this.findById(id);
    await this.toolRepository.softDelete(id);
  }

  // ============================================
  // TOOL EXECUTION METHODS
  // ============================================

  async logExecution(data: {
    tool_id: string;
    user_id?: string;
    session_id?: string;
    inputs?: any;
    outputs?: any;
    execution_time?: number;
    status?: string;
    error_message?: string;
    ip_address?: string;
    user_agent?: string;
    country?: string;
    device_type?: string;
    browser?: string;
    was_exported?: boolean;
    export_format?: string;
  }): Promise<ToolExecution> {
    const execution = this.toolExecutionRepository.create(data);
    const savedExecution = await this.toolExecutionRepository.save(execution);

    // Increment tool usage count
    await this.incrementUsage(data.tool_id);

    return savedExecution;
  }

  async getExecutionStats(toolId: string): Promise<{
    total: number;
    successful: number;
    failed: number;
    average_time: number;
    export_rate: number;
  }> {
    const total = await this.toolExecutionRepository.count({
      where: { tool_id: toolId },
    });

    const successful = await this.toolExecutionRepository.count({
      where: { tool_id: toolId, status: 'success' },
    });

    const failed = await this.toolExecutionRepository.count({
      where: { tool_id: toolId, status: 'error' },
    });

    const averageTime = await this.toolExecutionRepository
      .createQueryBuilder('execution')
      .select('AVG(execution.execution_time)', 'avg')
      .where('execution.tool_id = :toolId', { toolId })
      .andWhere('execution.status = :status', { status: 'success' })
      .getRawOne();

    const exported = await this.toolExecutionRepository.count({
      where: { tool_id: toolId, was_exported: true },
    });

    return {
      total,
      successful,
      failed,
      average_time: Math.round(averageTime?.avg || 0),
      export_rate: total > 0 ? (exported / total) * 100 : 0,
    };
  }

  async getToolsStats(): Promise<{
    total: number;
    active: number;
    premium: number;
    byType: { type: string; count: number }[];
    topTools: { name: string; usage_count: number }[];
  }> {
    const total = await this.toolRepository.count();
    const active = await this.toolRepository.count({
      where: { is_active: true },
    });
    const premium = await this.toolRepository.count({
      where: { is_premium: true },
    });

    const byType = await this.toolRepository
      .createQueryBuilder('tool')
      .select('tool.tool_type, COUNT(*) as count')
      .groupBy('tool.tool_type')
      .getRawMany();

    const topTools = await this.toolRepository.find({
      select: ['name', 'usage_count'],
      order: { usage_count: 'DESC' },
      take: 10,
    });

    return {
      total,
      active,
      premium,
      byType: byType.map((t) => ({
        type: t.tool_type,
        count: parseInt(t.count, 10),
      })),
      topTools: topTools.map((t) => ({
        name: t.name,
        usage_count: t.usage_count,
      })),
    };
  }
}