import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsArray,
  IsUUID,
  IsObject,
  Min,
  Max,
  MaxLength,
  IsIn,
  IsJSON,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateToolDto {
  @ApiProperty({ example: 'Break-Even Calculator' })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiProperty({ example: 'break-even-calculator' })
  @IsString()
  @MaxLength(255)
  slug: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  category_id: string;

  @ApiProperty({ example: 'Calculate your break-even point and margin of safety.' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'calculator' })
  @IsString()
  @IsIn(['calculator', 'generator', 'analyzer', 'converter', 'assistant'])
  tool_type: string;

  @ApiProperty({
    example: {
      type: 'object',
      properties: {
        fixed_costs: { type: 'number', description: 'Total fixed costs' },
        variable_cost_per_unit: { type: 'number', description: 'Variable cost per unit' },
        price_per_unit: { type: 'number', description: 'Selling price per unit' },
      },
      required: ['fixed_costs', 'variable_cost_per_unit', 'price_per_unit'],
    },
  })
  @IsObject()
  input_schema: any;

  @ApiPropertyOptional({
    example: {
      type: 'object',
      properties: {
        break_even_units: { type: 'number' },
        break_even_revenue: { type: 'number' },
        margin_of_safety: { type: 'number' },
      },
    },
  })
  @IsOptional()
  @IsObject()
  output_schema?: any;

  @ApiPropertyOptional({
    example: {
      fixed_costs: { type: 'number', minimum: 0 },
      variable_cost_per_unit: { type: 'number', minimum: 0 },
      price_per_unit: { type: 'number', minimum: 0 },
    },
  })
  @IsOptional()
  @IsObject()
  validation_schema?: any;

  @ApiPropertyOptional({ example: '📊' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  icon?: string;

  @ApiPropertyOptional({ example: '#2563eb' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  color?: string;

  @ApiPropertyOptional({ example: '2 minutes' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  estimated_time?: string;

  @ApiPropertyOptional({ example: 'beginner' })
  @IsOptional()
  @IsString()
  @IsIn(['beginner', 'intermediate', 'advanced'])
  difficulty_level?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  is_premium?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiPropertyOptional({ example: '1.0.0' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  version?: string;

  @ApiPropertyOptional({ example: 'Break-Even Calculator | LaunchDesk' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  seo_title?: string;

  @ApiPropertyOptional({ example: 'Calculate your break-even point and margin of safety with this free business tool.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  meta_description?: string;

  @ApiPropertyOptional({ example: ['break-even', 'calculator', 'business'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ example: 'A guide on how to use the break-even calculator...' })
  @IsOptional()
  @IsString()
  guide_content?: string;

  @ApiPropertyOptional({
    example: [
      { question: 'What is break-even point?', answer: 'The point where total revenue equals total costs.' },
    ],
  })
  @IsOptional()
  @IsArray()
  faqs?: any[];

  @ApiPropertyOptional({
    example: [
      { title: 'Example 1', inputs: { fixed_costs: 10000, variable_cost_per_unit: 50, price_per_unit: 100 } },
    ],
  })
  @IsOptional()
  @IsArray()
  examples?: any[];

  @ApiPropertyOptional({ example: ['550e8400-e29b-41d4-a716-446655440000'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  related_tools?: string[];

  @ApiPropertyOptional({ example: ['550e8400-e29b-41d4-a716-446655440000'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  related_articles?: string[];

  @ApiPropertyOptional({ example: ['550e8400-e29b-41d4-a716-446655440000'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  related_opportunities?: string[];
}

export class UpdateToolDto {
  @ApiPropertyOptional({ example: 'Break-Even Calculator' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({ example: 'break-even-calculator' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  slug?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiPropertyOptional({ example: 'Calculate your break-even point and margin of safety.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'calculator' })
  @IsOptional()
  @IsString()
  @IsIn(['calculator', 'generator', 'analyzer', 'converter', 'assistant'])
  tool_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  input_schema?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  output_schema?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  validation_schema?: any;

  @ApiPropertyOptional({ example: '📊' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  icon?: string;

  @ApiPropertyOptional({ example: '#2563eb' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  color?: string;

  @ApiPropertyOptional({ example: '2 minutes' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  estimated_time?: string;

  @ApiPropertyOptional({ example: 'beginner' })
  @IsOptional()
  @IsString()
  @IsIn(['beginner', 'intermediate', 'advanced'])
  difficulty_level?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  is_premium?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @ApiPropertyOptional({ example: '1.0.1' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  version?: string;

  @ApiPropertyOptional({ example: 'Break-Even Calculator | LaunchDesk' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  seo_title?: string;

  @ApiPropertyOptional({ example: 'Calculate your break-even point and margin of safety with this free business tool.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  meta_description?: string;

  @ApiPropertyOptional({ example: ['break-even', 'calculator', 'business'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @ApiPropertyOptional({ example: 'A guide on how to use the break-even calculator...' })
  @IsOptional()
  @IsString()
  guide_content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  faqs?: any[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  examples?: any[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  related_tools?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  related_articles?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  related_opportunities?: string[];
}

export class SearchToolDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  category_id?: string;

  @IsOptional()
  @IsString()
  tool_type?: string;

  @IsOptional()
  @IsBoolean()
  is_premium?: boolean;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['beginner', 'intermediate', 'advanced'])
  difficulty_level?: string;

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
  @IsIn(['created_at', 'usage_count', 'name', 'rating'])
  sort_by?: string = 'created_at';

  @IsOptional()
  @IsString()
  @IsIn(['ASC', 'DESC'])
  sort_order?: string = 'DESC';
}

import { Type } from 'class-transformer';