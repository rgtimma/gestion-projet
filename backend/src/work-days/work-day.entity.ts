import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Activity } from '../activities/activity.entity';

export enum DayType {
  WEEKDAY = 'weekday',
  WEEKEND = 'weekend',
}

@Entity('work_days')
export class WorkDay {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  workDate: Date;

  @Column({ type: 'enum', enum: DayType, default: DayType.WEEKDAY })
  dayType: DayType;

  @Column({ default: true })
  isBillable: boolean;

  @Column({ default: false })
  isTnf: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 1 })
  billableDays: number;

  @Column({ default: false })
  givesRecoveryDay: boolean;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @ManyToOne(() => Activity, a => a.workDays, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'activity_id' })
  activity: Activity;

  @Column()
  activityId: number;

  @CreateDateColumn()
  createdAt: Date;
}
