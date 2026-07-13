import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ContentService } from './content.service';
import {
  CreateArticleDto,
  UpdateArticleDto,
  SearchArticleDto,
} from './dto/article.dto';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Content')
@Controller('api/content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  // ============================================
  // PUBLIC ENDPOINTS
  // ============================================

  @Get('articles')
  @Public()
  @ApiOperation({ summary: 'Get all published articles' })
  @ApiResponse({ status: 200, description: 'List of articles' })
  async findAllArticles(@Query() searchDto: SearchArticleDto) {
    return this.contentService.findPublished(searchDto);
  }

  @Get('articles/popular')
  @Public()
  @ApiOperation({ summary: 'Get popular articles' })
  @ApiResponse({ status: 200, description: 'List of popular articles' })
  async getPopular(@Query('limit') limit?: number) {
    return this.contentService.getPopularArticles(Number(limit) || 10);
  }

  @Get('articles/recent')
  @Public()
  @ApiOperation({ summary: 'Get recent articles' })
  @ApiResponse({ status: 200, description: 'List of recent articles' })
  async getRecent(@Query('limit') limit?: number) {
    return this.contentService.getRecentArticles(Number(limit) || 10);
  }

  @Get('articles/:id')
  @Public()
  @ApiOperation({ summary: 'Get article by ID' })
  @ApiResponse({ status: 200, description: 'Article found' })
  @ApiResponse({ status: 404, description: 'Article not found' })
  async findArticleById(@Param('id', ParseUUIDPipe) id: string) {
    await this.contentService.incrementView(id);
    return this.contentService.findById(id);
  }

  @Get('articles/slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get article by slug' })
  @ApiResponse({ status: 200, description: 'Article found' })
  @ApiResponse({ status: 404, description: 'Article not found' })
  async findArticleBySlug(@Param('slug') slug: string) {
    const article = await this.contentService.findBySlug(slug);
    await this.contentService.incrementView(article.id);
    return article;
  }

  @Get('articles/:id/related')
  @Public()
  @ApiOperation({ summary: 'Get related articles' })
  @ApiResponse({ status: 200, description: 'List of related articles' })
  async getRelated(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('limit') limit?: number,
  ) {
    return this.contentService.getRelatedArticles(id, Number(limit) || 3);
  }

  @Get('categories')
  @Public()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiResponse({ status: 200, description: 'List of categories' })
  async findAllCategories() {
    return this.contentService.findAllCategories();
  }

  @Get('categories/:id')
  @Public()
  @ApiOperation({ summary: 'Get category by ID' })
  @ApiResponse({ status: 200, description: 'Category found' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findCategoryById(@Param('id', ParseUUIDPipe) id: string) {
    return this.contentService.findCategoryById(id);
  }

  @Get('categories/slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get category by slug' })
  @ApiResponse({ status: 200, description: 'Category found' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findCategoryBySlug(@Param('slug') slug: string) {
    return this.contentService.findCategoryBySlug(slug);
  }

  @Get('categories/:slug/articles')
  @Public()
  @ApiOperation({ summary: 'Get articles by category' })
  @ApiResponse({ status: 200, description: 'List of articles' })
  async findArticlesByCategory(
    @Param('slug') slug: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.contentService.findByCategory(slug, Number(page), Number(limit));
  }

  @Get('tags')
  @Public()
  @ApiOperation({ summary: 'Get all tags' })
  @ApiResponse({ status: 200, description: 'List of tags' })
  async findAllTags() {
    return this.contentService.findAllTags();
  }

  @Get('tags/:slug/articles')
  @Public()
  @ApiOperation({ summary: 'Get articles by tag' })
  @ApiResponse({ status: 200, description: 'List of articles' })
  async findArticlesByTag(
    @Param('slug') slug: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.contentService.findByTag(slug, Number(page), Number(limit));
  }

  // ============================================
  // PROTECTED ENDPOINTS (Admin/Editor)
  // ============================================

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get content statistics (admin only)' })
  @ApiResponse({ status: 200, description: 'Content statistics' })
  async getStats() {
    return this.contentService.getStats();
  }

  @Post('articles')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new article (admin/editor only)' })
  @ApiResponse({ status: 201, description: 'Article created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async createArticle(
    @Body() createDto: CreateArticleDto,
    @CurrentUser() user: any,
  ) {
    createDto.author_id = user.id;
    return this.contentService.create(createDto);
  }

  @Post('categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new category (admin only)' })
  @ApiResponse({ status: 201, description: 'Category created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async createCategory(@Body() createDto: CreateCategoryDto) {
    return this.contentService.createCategory(createDto);
  }

  @Post('tags')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new tag (admin/editor only)' })
  @ApiResponse({ status: 201, description: 'Tag created' })
  async createTag(@Body() body: { name: string }) {
    return this.contentService.createTag(body.name);
  }

  @Post('articles/:id/like')
  @Public()
  @ApiOperation({ summary: 'Like an article' })
  @ApiResponse({ status: 200, description: 'Article liked' })
  async likeArticle(@Param('id', ParseUUIDPipe) id: string) {
    await this.contentService.incrementLike(id);
    return { success: true };
  }

  @Post('articles/:id/share')
  @Public()
  @ApiOperation({ summary: 'Share an article' })
  @ApiResponse({ status: 200, description: 'Article shared' })
  async shareArticle(@Param('id', ParseUUIDPipe) id: string) {
    await this.contentService.incrementShare(id);
    return { success: true };
  }

  @Put('articles/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an article (admin/editor only)' })
  @ApiResponse({ status: 200, description: 'Article updated' })
  @ApiResponse({ status: 404, description: 'Article not found' })
  async updateArticle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateArticleDto,
  ) {
    return this.contentService.update(id, updateDto);
  }

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a category (admin only)' })
  @ApiResponse({ status: 200, description: 'Category updated' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateCategoryDto,
  ) {
    return this.contentService.updateCategory(id, updateDto);
  }

  @Delete('articles/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an article (admin only)' })
  @ApiResponse({ status: 204, description: 'Article deleted' })
  @ApiResponse({ status: 404, description: 'Article not found' })
  async deleteArticle(@Param('id', ParseUUIDPipe) id: string) {
    await this.contentService.delete(id);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a category (admin only)' })
  @ApiResponse({ status: 204, description: 'Category deleted' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async deleteCategory(@Param('id', ParseUUIDPipe) id: string) {
    await this.contentService.deleteCategory(id);
  }

  @Delete('tags/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a tag (admin only)' })
  @ApiResponse({ status: 204, description: 'Tag deleted' })
  @ApiResponse({ status: 404, description: 'Tag not found' })
  async deleteTag(@Param('id', ParseUUIDPipe) id: string) {
    await this.contentService.deleteTag(id);
  }
}