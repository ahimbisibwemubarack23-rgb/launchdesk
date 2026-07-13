import {
  Entity,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ToolCategory } from './tool-category.entity';

@Entity('tools')
export class Tool {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Identification
  @Column({ type: 'varchar', length: 255 })
  @Index()
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @Index()
  slug: string;

  @ManyToOne(() => ToolCategory)
  @JoinColumn({ name: 'category_id' })
  category: ToolCategory;

  @Column({ type: 'uuid' })
  category_id: string;

  // Description
  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', length: 50 })
  @Index()
  tool_type: string; // calculator, generator, analyzer, converter, assistant

  // Configuration (JSON Schema)
  @Column({ type: 'jsonb' })
  input_schema: any;

  @Column({ type: 'jsonb', nullable: true })
  output_schema: any;

  @Column({ type: 'jsonb', nullable: true })
  validation_schema: any;

  // UI Configuration
  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  color: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  estimated_time: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  difficulty_level: string;

  // Metadata
  @Column({ type: 'boolean', default: false })
  @Index()
  is_premium: boolean;

  @Column({ type: 'boolean', default: true })
  @Index()
  is_active: boolean;

  @Column({ type: 'varchar', length: 20, default: '1.0.0' })
  version: string;

  @Column({ type: 'integer', default: 0 })
  @Index()
  usage_count: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  rating: number;

  @Column({ type: 'integer', default: 0 })
  rating_count: number;

  // SEO
  @Column({ type: 'varchar', length: 200, nullable: true })
  seo_title: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  meta_description: string;

  @Column({ type: 'text', array: true, nullable: true })
  keywords: string[];

  // Content
  @Column({ type: 'text', nullable: true })
  guide_content: string;

  @Column({ type: 'jsonb', nullable: true })
  faqs: any;

  @Column({ type: 'jsonb', nullable: true })
  examples: any;

  // Relationships
  @Column({ type: 'uuid', array: true, nullable: true })
  related_tools: string[];

  @Column({ type: 'uuid', array: true, nullable: true })
  related_articles: string[];

  @Column({ type: 'uuid', array: true, nullable: true })
  related_opportunities: string[];

  // Timestamps
  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;
}