import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Travel } from './travel.entity';

@Injectable()
export class TravelsService {
  constructor(@InjectRepository(Travel) private repo: Repository<Travel>) {}

  create(dto: Partial<Travel>): Promise<Travel> {
    // Auto-compute: weekend return => recovery day
    if (dto.returnDate) {
      const returnDay = new Date(dto.returnDate).getDay();
      dto.returnGivesRecoveryDay = (returnDay === 0 || returnDay === 6);
    }
    // Weekday departure not billed => TNF
    if (dto.departureDate) {
      const deptDay = new Date(dto.departureDate).getDay();
      const isWeekday = deptDay !== 0 && deptDay !== 6;
      dto.isDepartureTnf = isWeekday && !dto.isDepartureBilled;
    }
    return this.repo.save(this.repo.create(dto));
  }

  findByActivity(activityId: number): Promise<Travel[]> {
    return this.repo.find({ where: { activityId }, order: { departureDate: 'ASC' } });
  }

  async update(id: number, dto: Partial<Travel>): Promise<Travel | null> {
    await this.repo.update(id, dto);
    return this.repo.findOne({ where: { id } });
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
