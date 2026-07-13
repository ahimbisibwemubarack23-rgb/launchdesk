import {
  Entity,
  Column,
  CreateDateColumn,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Tool } from './tool.entity';

@Entity('tool_executions')
export class ToolExecution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Tool)
  @JoinColumn({ name: 'tool_id' })
  tool: Tool;

  @Column({ type: 'uuid' })
  @Index()
  tool_id: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  user_id: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  session_id: string;

  @Column({ type: 'jsonb', nullable: true })
  inputs: any;

  @Column({ type: 'jsonb', nullable: true })
  outputs: any;

  @Column({ type: 'integer', nullable: true })
  execution_time: number;

  @Column({ type: 'varchar', length: 50, default: 'success' })
  @Index()
  status: string;

  @Column({ type: 'text', nullable: true })
  error_message: string;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ip_address: string;

  @Column({ type: 'text', nullable: true })
  user_agent: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  device_type: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  browser: string;

  @Column({ type: 'boolean', default: false })
  was_exported: boolean;

  @Column({ type: 'varchar', length: 20, nullable: true })
  export_format: string;

  @CreateDateColumn({ type: 'timestamp' })
  @Index()
  created_at: Date;
}