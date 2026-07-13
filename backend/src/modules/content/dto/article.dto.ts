import {
  IsString,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsArray,
  IsNumber,
  Min,
  Max,
  MaxLength,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateArticleDto {
  @ApiProperty({ example: 'How to Start a Business in 2025' })
  @IsString()
  @MaxLength(500)
  title: string;

  @ApiProperty({ example: 'how-to-start-a-business-in-2025' })
  @IsString()
  @MaxLength(500)
  slug: string;

  @ApiPropertyOptional({ example: 'A comprehensive guide to starting a business...' })
  @IsOptional()
  @IsString()
  excerpt?: string;

  @ApiPropertyOptional({ example: '<p>Full article content here...</p>' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ example: 'https://example.com/image.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  featured_image?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsOptional()
  @IsUUID()
  author_id?: string;

  @ApiPropertyOptional({ example: 'draft' })
  @IsOptional()
  @IsString()
  @IsIn(['draft', 'pending_review', 'published', 'archived'])
  status?: string;

  @ApiPropertyOptional({ example: 'How to Start a Business in 2025 | LaunchDesk' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  seo_title?: string;

  @ApiPropertyOptional({ example: 'Learn how to start a business in 2025 with this comprehensive guide...' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  meta_description?: string;

  @ApiPropertyOptional({ example: ['business', 'startup', 'entrepreneurship'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  reading_time?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_evergreen?: boolean;

  @ApiPropertyOptional({ example: ['550e8400-e29b-41d4-a716-446655440000'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  tag_ids?: string[];
}

export class UpdateArticleDto {
  @ApiPropertyOptional({ example: 'How to Start a Business in 2025' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  title?: string;

  @ApiPropertyOptional({ example: 'how-to-start-a-business-in-2025' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  slug?: string;

  @ApiPropertyOptional({ example: 'A comprehensive guide to starting a business...' })
  @IsOptional()
  @IsString()
  excerpt?: string;

  @ApiPropertyOptional({ example: '<p>Full article content here...</p>' })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiPropertyOptional({ example: 'https://example.com/image.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  featured_image?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsOptional()
  @IsUUID()
  author_id?: string;

  @ApiPropertyOptional({ example: 'published' })
  @IsOptional()
  @IsString()
  @IsIn(['draft', 'pending_review', 'published', 'archived'])
  status?: string;

  @ApiPropertyOptional({ example: 'How to Start a Business in 2025 | LaunchDesk' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  seo_title?: string;

  @ApiPropertyOptional({ example: 'Learn how to start a business in 2025 with this comprehensive guide...' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  meta_description?: string;

  @ApiPropertyOptional({ example: ['business', 'startup', 'entrepreneurship'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  reading_time?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_evergreen?: boolean;

  @ApiPropertyOptional({ example: ['550e8400-e29b-41d4-a716-446655440000'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  tag_ids?: string[];
}

export class SearchArticleDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  category_id?: string;

  @IsOptional()
  @IsString()
  category_slug?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  @IsIn(['draft', 'pending_review', 'published', 'archived'])
  status?: string;

  @IsOptional()
  @IsBoolean()
  is_featured?: boolean;

  @IsOptional()
  @IsBoolean()
  is_evergreen?: boolean;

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
  @IsIn(['created_at', 'published_at', 'views', 'title', 'reading_time'])
  sort_by?: string = 'published_at';

  @IsOptional()
  @IsString()
  @IsIn(['ASC', 'DESC'])
  sort_order?: string = 'DESC';
}