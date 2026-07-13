import {
  Entity,
  Column,
  CreateDateColumn,
  PrimaryGeneratedColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { Tool } from './tool.entity';

@Entity('tool_categories')
export class ToolCategory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  @Index()
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @Index()
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string;

  @Column({ type: 'integer', default: 0 })
  sort_order: number;

  @OneToMany(() => Tool, (tool) => tool.category)
  tools: Tool[];

  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;
}