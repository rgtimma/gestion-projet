import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MissionReport } from './mission-report.entity';

@Injectable()
export class MissionReportsService {
  constructor(@InjectRepository(MissionReport) private repo: Repository<MissionReport>) {}

  create(dto: Partial<MissionReport>): Promise<MissionReport> {
    return this.repo.save(this.repo.create(dto));
  }

  findByActivity(activityId: number): Promise<MissionReport[]> {
    return this.repo.find({ where: { activityId }, relations: ['author'], order: { createdAt: 'DESC' } });
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
