import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { Activity } from '../activities/activity.entity';

@Entity('travels')
export class Travel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  departureDate: Date;

  @Column({ type: 'date' })
  returnDate: Date;

  @Column({ default: false })
  isDepartureBilled: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  departureBillableDays: number;

  @Column({ default: false })
  isReturnBilled: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  returnBillableDays: number;

  // Weekend return => recovery day
  @Column({ default: false })
  returnGivesRecoveryDay: boolean;

  // Weekday departure not billed => TNF
  @Column({ default: false })
  isDepartureTnf: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  ticketCost: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  accommodationCost: number;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @ManyToOne(() => Activity, a => a.travels, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'activity_id' })
  activity: Activity;

  @Column()
  activityId: number;

  @CreateDateColumn()
  createdAt: Date;
}
