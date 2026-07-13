import {
  IsString,
  IsOptional,
  IsUrl,
  IsNumber,
  IsDate,
  IsBoolean,
  IsArray,
  IsUUID,
  Min,
  Max,
  MaxLength,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOpportunityDto {
  @ApiProperty({ example: 'Google Research Fellowship 2025' })
  @IsString()
  @MaxLength(500)
  title: string;

  @ApiProperty({ example: 'google-research-fellowship-2025' })
  @IsString()
  @MaxLength(500)
  slug: string;

  @ApiProperty({ example: 'Fellowship' })
  @IsString()
  @MaxLength(100)
  opportunity_type: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  organization_id: string;

  @ApiPropertyOptional({ example: 'USA' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @ApiPropertyOptional({ example: 'North America' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_remote?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  is_hybrid?: boolean;

  @ApiPropertyOptional({ example: 100000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  funding_amount?: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({ example: 'Full Scholarship' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  funding_type?: string;

  @ApiPropertyOptional({ example: '2025-12-31' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  deadline?: Date;

  @ApiPropertyOptional({ example: '2025-01-01' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date?: Date;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date?: Date;

  @ApiPropertyOptional({ example: '12 months' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  duration?: string;

  @ApiProperty({ example: 'Fully funded fellowship for early-career researchers...' })
  @IsString()
  summary: string;

  @ApiPropertyOptional({ example: 'Detailed description of the fellowship...' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Full tuition, stipend, and research support...' })
  @IsOptional()
  @IsString()
  benefits?: string;

  @ApiPropertyOptional({ example: 'Open to PhD graduates with less than 5 years experience...' })
  @IsOptional()
  @IsString()
  eligibility?: string;

  @ApiPropertyOptional({ example: 'CV, research proposal, 3 references...' })
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiPropertyOptional({ example: 'Based on research impact and proposal quality...' })
  @IsOptional()
  @IsString()
  selection_criteria?: string;

  @ApiPropertyOptional({ example: '1. Submit application, 2. Interview, 3. Final decision' })
  @IsOptional()
  @IsString()
  application_process?: string;

  @ApiProperty({ example: 'https://research.google/fellowship' })
  @IsUrl()
  @MaxLength(500)
  official_url: string;

  @ApiPropertyOptional({ example: 'https://apply.research.google/fellowship' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  application_url?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  application_fee?: number;

  @ApiPropertyOptional({ example: 'draft' })
  @IsOptional()
  @IsString()
  @IsIn(['draft', 'pending_review', 'published', 'archived'])
  status?: string;

  @ApiPropertyOptional({ example: 'pending' })
  @IsOptional()
  @IsString()
  @IsIn(['pending', 'verified', 'rejected'])
  verification_status?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @ApiPropertyOptional({ example: [] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];
}

export class UpdateOpportunityDto {
  @ApiPropertyOptional({ example: 'Google Research Fellowship 2025' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @ApiPropertyOptional({ example: 'google-research-fellowship-2025' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  slug?: string;

  @ApiPropertyOptional({ example: 'Fellowship' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  opportunity_type?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsOptional()
  @IsUUID()
  organization_id?: string;

  @ApiPropertyOptional({ example: 'USA' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  country?: string;

  @ApiPropertyOptional({ example: 'North America' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  region?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_remote?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  is_hybrid?: boolean;

  @ApiPropertyOptional({ example: 100000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  funding_amount?: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({ example: 'Full Scholarship' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  funding_type?: string;

  @ApiPropertyOptional({ example: '2025-12-31' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  deadline?: Date;

  @ApiPropertyOptional({ example: '2025-01-01' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  start_date?: Date;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  end_date?: Date;

  @ApiPropertyOptional({ example: '12 months' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  duration?: string;

  @ApiPropertyOptional({ example: 'Fully funded fellowship for early-career researchers...' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ example: 'Detailed description of the fellowship...' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Full tuition, stipend, and research support...' })
  @IsOptional()
  @IsString()
  benefits?: string;

  @ApiPropertyOptional({ example: 'Open to PhD graduates with less than 5 years experience...' })
  @IsOptional()
  @IsString()
  eligibility?: string;

  @ApiPropertyOptional({ example: 'CV, research proposal, 3 references...' })
  @IsOptional()
  @IsString()
  requirements?: string;

  @ApiPropertyOptional({ example: 'Based on research impact and proposal quality...' })
  @IsOptional()
  @IsString()
  selection_criteria?: string;

  @ApiPropertyOptional({ example: '1. Submit application, 2. Interview, 3. Final decision' })
  @IsOptional()
  @IsString()
  application_process?: string;

  @ApiPropertyOptional({ example: 'https://research.google/fellowship' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  official_url?: string;

  @ApiPropertyOptional({ example: 'https://apply.research.google/fellowship' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  application_url?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  application_fee?: number;

  @ApiPropertyOptional({ example: 'published' })
  @IsOptional()
  @IsString()
  @IsIn(['draft', 'pending_review', 'published', 'archived'])
  status?: string;

  @ApiPropertyOptional({ example: 'verified' })
  @IsOptional()
  @IsString()
  @IsIn(['pending', 'verified', 'rejected'])
  verification_status?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_verified?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_archived?: boolean;

  @ApiPropertyOptional({ example: [] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];
}

export class SearchOpportunityDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  opportunity_type?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  organization_id?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  deadline_before?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  deadline_after?: Date;

  @IsOptional()
  @IsNumber()
  @Min(0)
  min_funding?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  max_funding?: number;

  @IsOptional()
  @IsBoolean()
  is_verified?: boolean;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['draft', 'pending_review', 'published', 'archived'])
  status?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  @IsIn(['created_at', 'deadline', 'views', 'funding_amount', 'title'])
  sort_by?: string = 'created_at';

  @IsOptional()
  @IsString()
  @IsIn(['ASC', 'DESC'])
  sort_order?: string = 'DESC';
}