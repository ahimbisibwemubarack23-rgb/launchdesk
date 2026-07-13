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
import { ToolsService } from './tools.service';
import {
  CreateToolDto,
  UpdateToolDto,
  SearchToolDto,
} from './dto/tool.dto';
import { CreateToolCategoryDto, UpdateToolCategoryDto } from './dto/tool-category.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Throttle } from '../../common/decorators/throttle.decorator';

@ApiTags('Tools')
@Controller('api/tools')
export class ToolsController {
  constructor(private readonly toolsService: ToolsService) {}

  // ============================================
  // PUBLIC ENDPOINTS
  // ============================================

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all published tools' })
  @ApiResponse({ status: 200, description: 'List of tools' })
  async findAll(@Query() searchDto: SearchToolDto) {
    return this.toolsService.findPublished(searchDto);
  }

  @Get('popular')
  @Public()
  @ApiOperation({ summary: 'Get popular tools' })
  @ApiResponse({ status: 200, description: 'List of popular tools' })
  async getPopular(@Query('limit') limit?: number) {
    return this.toolsService.getPopularTools(Number(limit) || 10);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get tool statistics (admin only)' })
  @ApiResponse({ status: 200, description: 'Tool statistics' })
  async getStats() {
    return this.toolsService.getToolsStats();
  }

  @Get('categories')
  @Public()
  @ApiOperation({ summary: 'Get all tool categories' })
  @ApiResponse({ status: 200, description: 'List of tool categories' })
  async findAllCategories() {
    return this.toolsService.findAllCategories();
  }

  @Get('categories/:id')
  @Public()
  @ApiOperation({ summary: 'Get tool category by ID' })
  @ApiResponse({ status: 200, description: 'Category found' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findCategoryById(@Param('id', ParseUUIDPipe) id: string) {
    return this.toolsService.findCategoryById(id);
  }

  @Get('categories/slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get tool category by slug' })
  @ApiResponse({ status: 200, description: 'Category found' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async findCategoryBySlug(@Param('slug') slug: string) {
    return this.toolsService.findCategoryBySlug(slug);
  }

  @Get('categories/:id/tools')
  @Public()
  @ApiOperation({ summary: 'Get tools in a category' })
  @ApiResponse({ status: 200, description: 'List of tools' })
  async findToolsByCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.toolsService.findByCategory(id, Number(page), Number(limit));
  }

  @Get('recommended/:id')
  @Public()
  @ApiOperation({ summary: 'Get recommended tools' })
  @ApiResponse({ status: 200, description: 'List of recommended tools' })
  async getRecommended(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('limit') limit?: number,
  ) {
    return this.toolsService.getRecommendedTools(id, Number(limit) || 5);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get tool by ID' })
  @ApiResponse({ status: 200, description: 'Tool found' })
  @ApiResponse({ status: 404, description: 'Tool not found' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.toolsService.findById(id);
  }

  @Get('slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get tool by slug' })
  @ApiResponse({ status: 200, description: 'Tool found' })
  @ApiResponse({ status: 404, description: 'Tool not found' })
  async findBySlug(@Param('slug') slug: string) {
    return this.toolsService.findBySlug(slug);
  }

  @Get(':id/stats')
  @Public()
  @ApiOperation({ summary: 'Get tool execution stats' })
  @ApiResponse({ status: 200, description: 'Tool statistics' })
  async getExecutionStats(@Param('id', ParseUUIDPipe) id: string) {
    return this.toolsService.getExecutionStats(id);
  }

  // ============================================
  // PROTECTED ENDPOINTS (Admin/Editor)
  // ============================================

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new tool (admin/editor only)' })
  @ApiResponse({ status: 201, description: 'Tool created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async create(@Body() createDto: CreateToolDto) {
    return this.toolsService.create(createDto);
  }

  @Post('categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a tool category (admin only)' })
  @ApiResponse({ status: 201, description: 'Category created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async createCategory(@Body() createDto: CreateToolCategoryDto) {
    return this.toolsService.createCategory(createDto);
  }

  @Post(':id/execute')
  @Public()
  @Throttle(60, 30) // 30 executions per minute
  @ApiOperation({ summary: 'Execute a tool (log usage)' })
  @ApiResponse({ status: 200, description: 'Execution logged' })
  async execute(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: {
      inputs?: any;
      outputs?: any;
      execution_time?: number;
      status?: string;
      error_message?: string;
      was_exported?: boolean;
      export_format?: string;
    },
    @CurrentUser() user: any,
  ) {
    const executionData = {
      tool_id: id,
      user_id: user?.id,
      inputs: body.inputs,
      outputs: body.outputs,
      execution_time: body.execution_time,
      status: body.status || 'success',
      error_message: body.error_message,
      was_exported: body.was_exported || false,
      export_format: body.export_format,
    };

    return this.toolsService.logExecution(executionData);
  }

  @Post(':id/rate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle(60, 5)
  @ApiOperation({ summary: 'Rate a tool' })
  @ApiResponse({ status: 200, description: 'Tool rated' })
  async rateTool(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { rating: number },
  ) {
    return this.toolsService.rateTool(id, body.rating);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a tool (admin/editor only)' })
  @ApiResponse({ status: 200, description: 'Tool updated' })
  @ApiResponse({ status: 404, description: 'Tool not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateToolDto,
  ) {
    return this.toolsService.update(id, updateDto);
  }

  @Put('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a tool category (admin only)' })
  @ApiResponse({ status: 200, description: 'Category updated' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateToolCategoryDto,
  ) {
    return this.toolsService.updateCategory(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a tool (admin only)' })
  @ApiResponse({ status: 204, description: 'Tool deleted' })
  @ApiResponse({ status: 404, description: 'Tool not found' })
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.toolsService.delete(id);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a tool category (admin only)' })
  @ApiResponse({ status: 204, description: 'Category deleted' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  async deleteCategory(@Param('id', ParseUUIDPipe) id: string) {
    await this.toolsService.deleteCategory(id);
  }
}