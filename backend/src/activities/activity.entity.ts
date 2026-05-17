import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn } from 'typeorm';
import { Phase } from '../phases/phase.entity';
import { User } from '../users/user.entity';
import { WorkDay } from '../work-days/work-day.entity';
import { Travel } from '../travels/travel.entity';

export enum ActivityStatus {
  PLANIFIE = 'planifie',
  EN_COURS = 'en_cours',
  TERMINE = 'termine',
  SUSPENDU = 'suspendu',
}

@Entity('activities')
export class Activity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'enum', enum: ActivityStatus, default: ActivityStatus.PLANIFIE })
  status: ActivityStatus;

  @Column({ default: false })
  hasImpediment: boolean;

  @Column({ nullable: true, type: 'text' })
  impedimentDescription: string;

  @ManyToOne(() => Phase, phase => phase.activities, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'phase_id' })
  phase: Phase;

  @Column()
  phaseId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'resource_id' })
  resource: User;

  @Column()
  resourceId: number;

  @OneToMany(() => WorkDay, wd => wd.activity, { cascade: true })
  workDays: WorkDay[];

  @OneToMany(() => Travel, t => t.activity, { cascade: true })
  travels: Travel[];

  @CreateDateColumn()
  createdAt: Date;
}
