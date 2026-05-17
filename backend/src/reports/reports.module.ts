import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { Activity } from '../activities/activity.entity';
import { WorkDay } from '../work-days/work-day.entity';
import { Travel } from '../travels/travel.entity';
import { Estimation } from '../estimations/estimation.entity';
import { User } from '../users/user.entity';
import { Phase } from '../phases/phase.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Activity, WorkDay, Travel, Estimation, User, Phase])],
  providers: [ReportsService],
  controllers: [ReportsController],
})
export class ReportsModule {}
