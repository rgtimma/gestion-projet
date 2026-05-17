import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MissionReport } from './mission-report.entity';
import { MissionReportsService } from './mission-reports.service';
import { MissionReportsController } from './mission-reports.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MissionReport])],
  providers: [MissionReportsService],
  controllers: [MissionReportsController],
  exports: [MissionReportsService],
})
export class MissionReportsModule {}
