import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Project } from '../projects/project.entity';
import { Phase } from '../phases/phase.entity';
import { User } from '../users/user.entity';

@Entity('estimations')
export class Estimation {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Project, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  @Column()
  projectId: number;

  @ManyToOne(() => Phase, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'phase_id' })
  phase: Phase;

  @Column({ nullable: true })
  phaseId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'resource_id' })
  resource: User;

  @Column()
  resourceId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  estimatedDays: number;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}
