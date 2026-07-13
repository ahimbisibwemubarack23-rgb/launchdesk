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
import { Organization } from './organization.entity';

@Entity('opportunities')
export class Opportunity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Basic Information
  @Column({ type: 'varchar', length: 500 })
  @Index()
  title: string;

  @Column({ type: 'varchar', length: 500, unique: true })
  @Index()
  slug: string;

  @Column({ type: 'varchar', length: 100 })
  @Index()
  opportunity_type: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Column({ type: 'uuid' })
  organization_id: string;

  // Location
  @Column({ type: 'varchar', length: 100, nullable: true })
  @Index()
  country: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  region: string;

  @Column({ type: 'boolean', default: false })
  is_remote: boolean;

  @Column({ type: 'boolean', default: false })
  is_hybrid: boolean;

  // Financial
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  funding_amount: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  funding_type: string;

  // Dates
  @Column({ type: 'date', nullable: true })
  @Index()
  deadline: Date;

  @Column({ type: 'date', nullable: true })
  start_date: Date;

  @Column({ type: 'date', nullable: true })
  end_date: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  duration: string;

  // Content
  @Column({ type: 'text' })
  summary: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  benefits: string;

  @Column({ type: 'text', nullable: true })
  eligibility: string;

  @Column({ type: 'text', nullable: true })
  requirements: string;

  @Column({ type: 'text', nullable: true })
  selection_criteria: string;

  @Column({ type: 'text', nullable: true })
  application_process: string;

  // Application
  @Column({ type: 'varchar', length: 500 })
  official_url: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  application_url: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  application_fee: number;

  // Metadata
  @Column({ type: 'varchar', length: 50, default: 'draft' })
  @Index()
  status: string;

  @Column({ type: 'varchar', length: 50, default: 'pending' })
  @Index()
  verification_status: string;

  @Column({ type: 'boolean', default: false })
  @Index()
  is_featured: boolean;

  @Column({ type: 'boolean', default: false })
  @Index()
  is_verified: boolean;

  @Column({ type: 'boolean', default: false })
  is_archived: boolean;

  // SEO
  @Column({ type: 'varchar', length: 200, nullable: true })
  seo_title: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  meta_description: string;

  @Column({ type: 'text', array: true, nullable: true })
  keywords: string[];

  // Analytics
  @Column({ type: 'integer', default: 0 })
  views: number;

  @Column({ type: 'integer', default: 0 })
  clicks: number;

  @Column({ type: 'integer', default: 0 })
  saves: number;

  @Column({ type: 'integer', default: 0 })
  applications: number;

  // AI Fields
  @Column({ type: 'text', nullable: true })
  ai_summary: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  ai_confidence_score: number;

  @Column({ type: 'timestamp', nullable: true })
  ai_processed_at: Date;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ai_model_version: string;

  // Editorial
  @Column({ type: 'uuid', nullable: true })
  editor_id: string;

  @Column({ type: 'text', nullable: true })
  review_notes: string;

  // Timestamps
  @Column({ type: 'timestamp', nullable: true })
  published_at: Date;

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  archived_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  // Versioning
  @Column({ type: 'integer', default: 1 })
  version: number;

  @Column({ type: 'uuid', nullable: true })
  original_id: string;
}