import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Phase } from '../phases/phase.entity';

export enum ProjectStatus {
  EN_COURS = 'en_cours',
  TERMINE = 'termine',
  SUSPENDU = 'suspendu',
  PLANIFIE = 'planifie',
}

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  client: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  contractAmount: number;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'enum', enum: ProjectStatus, default: ProjectStatus.PLANIFIE })
  status: ProjectStatus;

  @Column({ nullable: true })
  projectManager: string;

  @OneToMany(() => Phase, phase => phase.project, { cascade: true })
  phases: Phase[];

  @CreateDateColumn()
  createdAt: Date;
}
