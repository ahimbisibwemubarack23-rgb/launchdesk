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
import { OpportunitiesService } from './opportunities.service';
import {
  CreateOpportunityDto,
  UpdateOpportunityDto,
  SearchOpportunityDto,
} from './dto/opportunity.dto';
import { CreateOrganizationDto, UpdateOrganizationDto } from './dto/organization.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Throttle } from '../../common/decorators/throttle.decorator';

@ApiTags('Opportunities')
@Controller('api/opportunities')
export class OpportunitiesController {
  constructor(private readonly opportunitiesService: OpportunitiesService) {}

  // ============================================
  // PUBLIC ENDPOINTS
  // ============================================

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all published opportunities' })
  @ApiResponse({ status: 200, description: 'List of opportunities' })
  async findAll(@Query() searchDto: SearchOpportunityDto) {
    return this.opportunitiesService.findPublished(searchDto);
  }

  @Get('all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all opportunities (admin/editor only)' })
  @ApiResponse({ status: 200, description: 'List of all opportunities' })
  async findAllAdmin(@Query() searchDto: SearchOpportunityDto) {
    return this.opportunitiesService.findAll(searchDto);
  }

  @Get('expiring-soon')
  @Public()
  @ApiOperation({ summary: 'Get opportunities expiring soon' })
  @ApiResponse({ status: 200, description: 'List of expiring opportunities' })
  async findExpiringSoon(@Query('days') days?: number) {
    return this.opportunitiesService.findExpiringSoon(days || 30);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get opportunity statistics (admin/editor only)' })
  @ApiResponse({ status: 200, description: 'Opportunity statistics' })
  async getStats() {
    return this.opportunitiesService.getStats();
  }

  @Get('organizations')
  @Public()
  @ApiOperation({ summary: 'Get all organizations' })
  @ApiResponse({ status: 200, description: 'List of organizations' })
  async findOrganizations(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('country') country?: string,
    @Query('verified') verified?: string,
  ) {
    const isVerified = verified === 'true' ? true : verified === 'false' ? false : undefined;
    return this.opportunitiesService.findOrganizations(
      Number(page),
      Number(limit),
      search,
      country,
      isVerified,
    );
  }

  @Get('organizations/:id')
  @Public()
  @ApiOperation({ summary: 'Get organization by ID' })
  @ApiResponse({ status: 200, description: 'Organization found' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async findOrganizationById(@Param('id', ParseUUIDPipe) id: string) {
    return this.opportunitiesService.findOrganizationById(id);
  }

  @Get('organizations/slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get organization by slug' })
  @ApiResponse({ status: 200, description: 'Organization found' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async findOrganizationBySlug(@Param('slug') slug: string) {
    return this.opportunitiesService.findOrganizationBySlug(slug);
  }

  @Get('organizations/:id/opportunities')
  @Public()
  @ApiOperation({ summary: 'Get opportunities by organization' })
  @ApiResponse({ status: 200, description: 'List of opportunities' })
  async findOpportunitiesByOrganization(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.opportunitiesService.findByOrganizationId(id, Number(page), Number(limit));
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get opportunity by ID' })
  @ApiResponse({ status: 200, description: 'Opportunity found' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    // Increment view count
    await this.opportunitiesService.incrementView(id);
    return this.opportunitiesService.findById(id);
  }

  @Get('slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Get opportunity by slug' })
  @ApiResponse({ status: 200, description: 'Opportunity found' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async findBySlug(@Param('slug') slug: string) {
    // Increment view count
    const opportunity = await this.opportunitiesService.findBySlug(slug);
    await this.opportunitiesService.incrementView(opportunity.id);
    return opportunity;
  }

  // ============================================
  // PROTECTED ENDPOINTS (Admin/Editor)
  // ============================================

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new opportunity (admin/editor only)' })
  @ApiResponse({ status: 201, description: 'Opportunity created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async create(@Body() createDto: CreateOpportunityDto, @CurrentUser() user: any) {
    const opportunity = await this.opportunitiesService.create(createDto);
    return opportunity;
  }

  @Post('organizations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new organization (admin/editor only)' })
  @ApiResponse({ status: 201, description: 'Organization created' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async createOrganization(@Body() createOrgDto: CreateOrganizationDto) {
    return this.opportunitiesService.createOrganization(createOrgDto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an opportunity (admin/editor only)' })
  @ApiResponse({ status: 200, description: 'Opportunity updated' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateOpportunityDto,
  ) {
    return this.opportunitiesService.update(id, updateDto);
  }

  @Put('organizations/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an organization (admin/editor only)' })
  @ApiResponse({ status: 200, description: 'Organization updated' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async updateOrganization(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateOrgDto: UpdateOrganizationDto,
  ) {
    return this.opportunitiesService.updateOrganization(id, updateOrgDto);
  }

  @Put(':id/archive')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'editor')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Archive an opportunity (admin/editor only)' })
  @ApiResponse({ status: 200, description: 'Opportunity archived' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.opportunitiesService.archive(id);
  }

  @Post(':id/increment-click')
  @Public()
  @Throttle(60, 10) // 10 clicks per minute
  @ApiOperation({ summary: 'Increment click count for an opportunity' })
  @ApiResponse({ status: 200, description: 'Click count incremented' })
  async incrementClick(@Param('id', ParseUUIDPipe) id: string) {
    await this.opportunitiesService.incrementClick(id);
    return { success: true };
  }

  @Post(':id/increment-save')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle(60, 10)
  @ApiOperation({ summary: 'Increment save count for an opportunity' })
  @ApiResponse({ status: 200, description: 'Save count incremented' })
  async incrementSave(@Param('id', ParseUUIDPipe) id: string) {
    await this.opportunitiesService.incrementSave(id);
    return { success: true };
  }

  @Post(':id/increment-application')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle(60, 5)
  @ApiOperation({ summary: 'Increment application count for an opportunity' })
  @ApiResponse({ status: 200, description: 'Application count incremented' })
  async incrementApplication(@Param('id', ParseUUIDPipe) id: string) {
    await this.opportunitiesService.incrementApplication(id);
    return { success: true };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an opportunity (admin only)' })
  @ApiResponse({ status: 204, description: 'Opportunity deleted' })
  @ApiResponse({ status: 404, description: 'Opportunity not found' })
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.opportunitiesService.delete(id);
  }

  @Delete('organizations/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an organization (admin only)' })
  @ApiResponse({ status: 204, description: 'Organization deleted' })
  @ApiResponse({ status: 404, description: 'Organization not found' })
  async deleteOrganization(@Param('id', ParseUUIDPipe) id: string) {
    await this.opportunitiesService.deleteOrganization(id);
  }
}