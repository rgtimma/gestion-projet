import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Activity } from '../activities/activity.entity';
import { User } from '../users/user.entity';

export enum ReportType {
  RAPPORT = 'rapport',
  COMMENTAIRE = 'commentaire',
  ALERTE = 'alerte',
}

@Entity('mission_reports')
export class MissionReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: ReportType, default: ReportType.RAPPORT })
  reportType: ReportType;

  @Column({ type: 'text' })
  content: string;

  @ManyToOne(() => Activity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'activity_id' })
  activity: Activity;

  @Column()
  activityId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'author_id' })
  author: User;

  @Column()
  authorId: number;

  @CreateDateColumn()
  createdAt: Date;
}
