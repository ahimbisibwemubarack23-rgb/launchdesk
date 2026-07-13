import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { OpportunitiesController } from './opportunities.controller';
import { OpportunitiesService } from './opportunities.service';
import { OpportunityReviewController } from './controllers/opportunity-review.controller';
import { OpportunityReviewService } from './services/opportunity-review.service';
import { OpportunityIngestionService } from './services/opportunity-ingestion.service';
import { Opportunity } from './entities/opportunity.entity';
import { Organization } from './entities/organization.entity';
import { EmailModule } from '../../email/email.module';
import { ContentModule } from '../content/content.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Opportunity, Organization]),
    BullModule.registerQueue({
      name: 'opportunity-queue',
    }),
    EmailModule,
    ContentModule,
  ],
  controllers: [
    OpportunitiesController,
    OpportunityReviewController,
  ],
  providers: [
    OpportunitiesService,
    OpportunityReviewService,
    OpportunityIngestionService,
  ],
  exports: [OpportunitiesService],
})
export class OpportunitiesModule {}