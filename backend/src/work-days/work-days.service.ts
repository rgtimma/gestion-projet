import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkDay, DayType } from './work-day.entity';

@Injectable()
export class WorkDaysService {
  constructor(@InjectRepository(WorkDay) private repo: Repository<WorkDay>) {}

  create(dto: Partial<WorkDay>): Promise<WorkDay> {
    // Auto-detect weekend
    if (dto.workDate) {
      const day = new Date(dto.workDate).getDay();
      dto.dayType = (day === 0 || day === 6) ? DayType.WEEKEND : DayType.WEEKDAY;
      if (dto.dayType === DayType.WEEKEND && dto.isBillable) {
        dto.givesRecoveryDay = true;
      }
      if (dto.dayType === DayType.WEEKDAY && !dto.isBillable) {
        dto.isTnf = true;
      }
    }
    return this.repo.save(this.repo.create(dto));
  }

  findByActivity(activityId: number): Promise<WorkDay[]> {
    return this.repo.find({ where: { activityId }, order: { workDate: 'ASC' } });
  }

  async update(id: number, dto: Partial<WorkDay>): Promise<WorkDay | null> {
    await this.repo.update(id, dto);
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
