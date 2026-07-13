import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere, In, Between } from 'typeorm';
import { Article } from './entities/article.entity';
import { Category } from './entities/category.entity';
import { Tag } from './entities/tag.entity';
import {
  CreateArticleDto,
  UpdateArticleDto,
  SearchArticleDto,
} from './dto/article.dto';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { slugify } from '../../common/utils/slugify.util';

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);

  constructor(
    @InjectRepository(Article)
    private articleRepository: Repository<Article>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Tag)
    private tagRepository: Repository<Tag>,
  ) {}

  // ============================================
  // CATEGORY METHODS
  // ============================================

  async createCategory(createDto: CreateCategoryDto): Promise<Category> {
    const slug = slugify(createDto.slug || createDto.name);
    const existingCategory = await this.categoryRepository.findOne({
      where: { slug },
    });

    if (existingCategory) {
      throw new BadRequestException(`Category with slug "${slug}" already exists`);
    }

    const category = this.categoryRepository.create({
      ...createDto,
      slug,
    });

    return this.categoryRepository.save(category);
  }

  async findAllCategories(): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { status: 'active' },
      relations: ['children'],
      order: { sort_order: 'ASC', name: 'ASC' },
    });
  }

  async findCategoryById(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['children', 'parent'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async findCategoryBySlug(slug: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { slug },
      relations: ['children', 'parent'],
    });

    if (!category) {
      throw new NotFoundException(`Category with slug "${slug}" not found`);
    }

    return category;
  }

  async updateCategory(
    id: string,
    updateDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findCategoryById(id);

    if (updateDto.slug) {
      updateDto.slug = slugify(updateDto.slug);
      const existingCategory = await this.categoryRepository.findOne({
        where: { slug: updateDto.slug },
      });
      if (existingCategory && existingCategory.id !== id) {
        throw new BadRequestException(
          `Category with slug "${updateDto.slug}" already exists`,
        );
      }
    }

    // Prevent self-parenting
    if (updateDto.parent_id === id) {
      throw new BadRequestException('A category cannot be its own parent');
    }

    Object.assign(category, updateDto);
    return this.categoryRepository.save(category);
  }

  async deleteCategory(id: string): Promise<void> {
    const category = await this.findCategoryById(id);
    
    // Check if category has articles
    const articleCount = await this.articleRepository.count({
      where: { category_id: id },
    });

    if (articleCount > 0) {
      throw new BadRequestException(
        `Cannot delete category with ${articleCount} articles. Reassign articles first.`,
      );
    }

    await this.categoryRepository.delete(id);
  }

  // ============================================
  // TAG METHODS
  // ============================================

  async createTag(name: string): Promise<Tag> {
    const slug = slugify(name);
    const existingTag = await this.tagRepository.findOne({
      where: { slug },
    });

    if (existingTag) {
      return existingTag;
    }

    const tag = this.tagRepository.create({ name, slug });
    return this.tagRepository.save(tag);
  }

  async findAllTags(): Promise<Tag[]> {
    return this.tagRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findTagById(id: string): Promise<Tag> {
    const tag = await this.tagRepository.findOne({
      where: { id },
    });

    if (!tag) {
      throw new NotFoundException(`Tag with ID ${id} not found`);
    }

    return tag;
  }

  async findTagBySlug(slug: string): Promise<Tag> {
    const tag = await this.tagRepository.findOne({
      where: { slug },
    });

    if (!tag) {
      throw new NotFoundException(`Tag with slug "${slug}" not found`);
    }

    return tag;
  }

  async deleteTag(id: string): Promise<void> {
    const tag = await this.findTagById(id);
    await this.tagRepository.delete(id);
  }

  // ============================================
  // ARTICLE METHODS
  // ============================================

  async create(createDto: CreateArticleDto): Promise<Article> {
    const slug = createDto.slug || slugify(createDto.title);
    const existingArticle = await this.articleRepository.findOne({
      where: { slug },
    });

    if (existingArticle) {
      throw new BadRequestException(`Article with slug "${slug}" already exists`);
    }

    // Calculate reading time if not provided
    let reading_time = createDto.reading_time;
    if (!reading_time && createDto.content) {
      const wordCount = createDto.content.replace(/<[^>]*>/g, '').split(/\s+/).length;
      reading_time = Math.max(1, Math.round(wordCount / 200));
    }

    const article = this.articleRepository.create({
      ...createDto,
      slug,
      reading_time,
    });

    // Handle tags if provided
    if (createDto.tag_ids && createDto.tag_ids.length > 0) {
      const tags = await this.tagRepository.findByIds(createDto.tag_ids);
      article.tags = tags;
    }

    const savedArticle = await this.articleRepository.save(article);

    // Update published_at if status is published
    if (createDto.status === 'published') {
      savedArticle.published_at = new Date();
      await this.articleRepository.save(savedArticle);
    }

    return savedArticle;
  }

  async findAll(
    searchDto: SearchArticleDto,
  ): Promise<{ data: Article[]; total: number; page: number; limit: number }> {
    const {
      search,
      category_id,
      category_slug,
      tags,
      status,
      is_featured,
      is_evergreen,
      page = 1,
      limit = 10,
      sort_by = 'published_at',
      sort_order = 'DESC',
    } = searchDto;

    const where: FindOptionsWhere<Article> = {};

    // Only show published by default for public
    if (!status) {
      where.status = 'published';
    } else {
      where.status = status;
    }

    if (search) {
      where.title = Like(`%${search}%`);
    }

    if (category_id) {
      where.category_id = category_id;
    }

    if (category_slug) {
      const category = await this.categoryRepository.findOne({
        where: { slug: category_slug },
      });
      if (category) {
        where.category_id = category.id;
      }
    }

    if (is_featured !== undefined) {
      where.is_featured = is_featured;
    }

    if (is_evergreen !== undefined) {
      where.is_evergreen = is_evergreen;
    }

    const queryBuilder = this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.tags', 'tags');

    // Apply where conditions
    if (where.title) {
      queryBuilder.andWhere('article.title ILIKE :search', { search: `%${search}%` });
    }
    if (where.category_id) {
      queryBuilder.andWhere('article.category_id = :categoryId', { category_id });
    }
    if (where.status) {
      queryBuilder.andWhere('article.status = :status', { status });
    }
    if (is_featured !== undefined) {
      queryBuilder.andWhere('article.is_featured = :isFeatured', { is_featured });
    }
    if (is_evergreen !== undefined) {
      queryBuilder.andWhere('article.is_evergreen = :isEvergreen', { is_evergreen });
    }

    // Handle tags filtering
    if (tags && tags.length > 0) {
      queryBuilder.andWhere('tags.slug IN (:...tags)', { tags });
    }

    // Order by
    queryBuilder.orderBy(`article.${sort_by}`, sort_order as 'ASC' | 'DESC');

    // Pagination
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  async findPublished(
    searchDto: SearchArticleDto,
  ): Promise<{ data: Article[]; total: number; page: number; limit: number }> {
    return this.findAll({
      ...searchDto,
      status: 'published',
    });
  }

  async findById(id: string): Promise<Article> {
    const article = await this.articleRepository.findOne({
      where: { id },
      relations: ['category', 'author', 'tags'],
    });

    if (!article) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }

    return article;
  }

  async findBySlug(slug: string): Promise<Article> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      relations: ['category', 'author', 'tags'],
    });

    if (!article) {
      throw new NotFoundException(`Article with slug "${slug}" not found`);
    }

    return article;
  }

  async findByCategory(
    categorySlug: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: Article[]; total: number; page: number; limit: number }> {
    const category = await this.findCategoryBySlug(categorySlug);

    const [data, total] = await this.articleRepository.findAndCount({
      where: {
        category_id: category.id,
        status: 'published',
      },
      relations: ['category', 'author', 'tags'],
      skip: (page - 1) * limit,
      take: limit,
      order: { published_at: 'DESC' },
    });

    return { data, total, page, limit };
  }

  async findByTag(
    tagSlug: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: Article[]; total: number; page: number; limit: number }> {
    const tag = await this.findTagBySlug(tagSlug);

    const [data, total] = await this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.tags', 'tags')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.author', 'author')
      .where('tags.id = :tagId', { tagId: tag.id })
      .andWhere('article.status = :status', { status: 'published' })
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('article.published_at', 'DESC')
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async getRelatedArticles(
    articleId: string,
    limit: number = 3,
  ): Promise<Article[]> {
    const article = await this.findById(articleId);

    // Find articles with same category or tags
    const relatedArticles = await this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.id != :articleId', { articleId })
      .andWhere('article.status = :status', { status: 'published' })
      .andWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select('tag.id')
          .from('article_tags', 'article_tags')
          .leftJoin('tags', 'tag', 'tag.id = article_tags.tag_id')
          .where('article_tags.article_id = :articleId')
          .getQuery();
        return `(article.category_id = :categoryId OR article.id IN (${subQuery}))`;
      })
      .setParameters({ categoryId: article.category_id, articleId })
      .orderBy('article.views', 'DESC')
      .take(limit)
      .getMany();

    return relatedArticles;
  }

  async update(id: string, updateDto: UpdateArticleDto): Promise<Article> {
    const article = await this.findById(id);

    // If slug is being updated, check uniqueness
    if (updateDto.slug) {
      updateDto.slug = slugify(updateDto.slug);
      const existingArticle = await this.articleRepository.findOne({
        where: { slug: updateDto.slug },
      });
      if (existingArticle && existingArticle.id !== id) {
        throw new BadRequestException(
          `Article with slug "${updateDto.slug}" already exists`,
        );
      }
    }

    // Update reading time if content changed
    if (updateDto.content) {
      const wordCount = updateDto.content.replace(/<[^>]*>/g, '').split(/\s+/).length;
      updateDto.reading_time = Math.max(1, Math.round(wordCount / 200));
    }

    // If status is being changed to published, set published_at
    if (updateDto.status === 'published' && article.status !== 'published') {
      updateDto.published_at = new Date();
    }

    Object.assign(article, updateDto);

    // Update tags if provided
    if (updateDto.tag_ids) {
      const tags = await this.tagRepository.findByIds(updateDto.tag_ids);
      article.tags = tags;
    }

    return this.articleRepository.save(article);
  }

  async incrementView(id: string): Promise<void> {
    await this.articleRepository.increment({ id }, 'views', 1);
  }

  async incrementLike(id: string): Promise<void> {
    await this.articleRepository.increment({ id }, 'likes', 1);
  }

  async incrementShare(id: string): Promise<void> {
    await this.articleRepository.increment({ id }, 'shares', 1);
  }

  async getPopularArticles(limit: number = 10): Promise<Article[]> {
    return this.articleRepository.find({
      where: { status: 'published' },
      relations: ['category'],
      order: { views: 'DESC' },
      take: limit,
    });
  }

  async getRecentArticles(limit: number = 10): Promise<Article[]> {
    return this.articleRepository.find({
      where: { status: 'published' },
      relations: ['category'],
      order: { published_at: 'DESC' },
      take: limit,
    });
  }

  async getStats(): Promise<{
    total: number;
    published: number;
    draft: number;
    featured: number;
    categories: { name: string; count: number }[];
    tags: { name: string; count: number }[];
  }> {
    const total = await this.articleRepository.count();
    const published = await this.articleRepository.count({
      where: { status: 'published' },
    });
    const draft = await this.articleRepository.count({
      where: { status: 'draft' },
    });
    const featured = await this.articleRepository.count({
      where: { is_featured: true },
    });

    const categories = await this.articleRepository
      .createQueryBuilder('article')
      .leftJoin('article.category', 'category')
      .select('category.name, COUNT(*) as count')
      .where('article.status = :status', { status: 'published' })
      .groupBy('category.name')
      .getRawMany();

    const tags = await this.articleRepository
      .createQueryBuilder('article')
      .leftJoin('article.tags', 'tags')
      .select('tags.name, COUNT(*) as count')
      .where('article.status = :status', { status: 'published' })
      .groupBy('tags.name')
      .getRawMany();

    return {
      total,
      published,
      draft,
      featured,
      categories: categories.map((c) => ({
        name: c.name || 'Uncategorized',
        count: parseInt(c.count, 10),
      })),
      tags: tags.map((t) => ({
        name: t.name || 'Untagged',
        count: parseInt(t.count, 10),
      })),
    };
  }

  async delete(id: string): Promise<void> {
    const article = await this.findById(id);
    await this.articleRepository.softDelete(id);
  }
}