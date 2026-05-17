import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkDay } from './work-day.entity';
import { WorkDaysService } from './work-days.service';
import { WorkDaysController } from './work-days.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WorkDay])],
  providers: [WorkDaysService],
  controllers: [WorkDaysController],
  exports: [WorkDaysService],
})
export class WorkDaysModule {}
