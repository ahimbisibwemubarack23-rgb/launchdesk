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
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { OpportunityReviewService } from '../services/opportunity-review.service';
import { OpportunityIngestionService } from '../services/opportunity-ingestion.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Throttle } from '../../../common/decorators/throttle.decorator';

@ApiTags('Admin - Opportunity Review')
@Controller('api/admin/opportunities')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'editor')
@ApiBearerAuth()
export class OpportunityReviewController {
  constructor(
    private readonly reviewService: OpportunityReviewService,
    private readonly ingestionService: OpportunityIngestionService,
  ) {}

  // ============================================
  // GET PENDING OPPORTUNITIES
  // ============================================

  @Get('pending')
  @ApiOperation({ summary: 'Get all pending opportunities for review' })
  @ApiResponse({ status: 200, description: 'List of pending opportunities' })
  async getPendingReviews(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ) {
    return this.reviewService.getPendingReviews(Number(page), Number(limit));
  }

  @Get('pending/count')
  @ApiOperation({ summary: 'Get count of pending opportunities' })
  @ApiResponse({ status: 200, description: 'Count of pending opportunities' })
  async getPendingCount() {
    const stats = await this.reviewService.getReviewStats();
    return { pending: stats.pending };
  }

  // ============================================
  // REVIEW STATISTICS
  // ============================================

  @Get('stats')
  @ApiOperation({ summary: 'Get review statistics' })
  @ApiResponse({ status: 200, description: 'Review statistics' })
  async getStats() {
    return this.reviewService.getReviewStats();
  }

  // ============================================
  // PUBLISH OPPORTUNITIES
  // ============================================

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish a pending opportunity' })
  @ApiResponse({ status: 200, description: 'Opportunity published' })
  async publishOpportunity(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
    @Body() body: {
      seo_title?: string;
      meta_description?: string;
      summary?: string;
      review_notes?: string;
    },
  ) {
    const changes = {
      seo_title: body.seo_title,
      meta_description: body.meta_description,
      summary: body.summary,
      review_notes: body.review_notes,
    };
    return this.reviewService.publishOpportunity(id, user.id, changes);
  }

  @Post('publish-multiple')
  @ApiOperation({ summary: 'Publish multiple opportunities' })
  @ApiResponse({ status: 200, description: 'Opportunities published' })
  async publishMultiple(
    @CurrentUser() user: any,
    @Body() body: { ids: string[] },
  ) {
    return this.reviewService.publishMultiple(body.ids, user.id);
  }

  // ============================================
  // REJECT OPPORTUNITIES
  // ============================================

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject a pending opportunity' })
  @ApiResponse({ status: 200, description: 'Opportunity rejected' })
  async rejectOpportunity(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
    @Body() body: { reason: string },
  ) {
    return this.reviewService.rejectOpportunity(id, user.id, body.reason);
  }

  @Post('reject-multiple')
  @ApiOperation({ summary: 'Reject multiple opportunities' })
  @ApiResponse({ status: 200, description: 'Opportunities rejected' })
  async rejectMultiple(
    @CurrentUser() user: any,
    @Body() body: { ids: string[]; reason: string },
  ) {
    return this.reviewService.rejectMultiple(body.ids, user.id, body.reason);
  }

  // ============================================
  // MANUAL INGESTION
  // ============================================

  @Post('ingest')
  @ApiOperation({ summary: 'Manually ingest an opportunity from URL' })
  @ApiResponse({ status: 200, description: 'Opportunity ingested' })
  async ingestFromUrl(@Body() body: { url: string }) {
    return this.ingestionService.ingestFromUrl(body.url);
  }

  @Post('ingest-batch')
  @ApiOperation({ summary: 'Manually ingest a batch of opportunities' })
  @ApiResponse({ status: 200, description: 'Batch ingestion started' })
  async ingestBatch(@Body() body: { urls: string[] }) {
    const results = [];
    for (const url of body.urls) {
      const result = await this.ingestionService.ingestFromUrl(url);
      results.push({ url, ...result });
    }
    return results;
  }

  // ============================================
  // TRIGGER AUTO-INGESTION
  // ============================================

  @Post('ingest-auto')
  @ApiOperation({ summary: 'Manually trigger auto-ingestion' })
  @ApiResponse({ status: 200, description: 'Auto-ingestion triggered' })
  @Throttle(60, 5) // Limit to 5 times per hour
  async triggerAutoIngestion() {
    await this.ingestionService.autoIngestOpportunities();
    return { success: true, message: 'Auto-ingestion triggered successfully' };
  }
}