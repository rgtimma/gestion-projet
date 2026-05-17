import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Activity } from './activity.entity';

@Injectable()
export class ActivitiesService {
  constructor(@InjectRepository(Activity) private repo: Repository<Activity>) {}

  async create(dto: Partial<Activity>): Promise<Activity> {
    // Check no overlap for same resource
    if (dto.resourceId && dto.startDate && dto.endDate) {
      const overlap = await this.repo.createQueryBuilder('a')
        .where('a.resource_id = :rid', { rid: dto.resourceId })
        .andWhere('a.start_date <= :end AND a.end_date >= :start', {
          start: dto.startDate, end: dto.endDate
        })
        .getOne();
      if (overlap) throw new BadRequestException('La ressource a déjà une activité sur cette période');
    }
    return this.repo.save(this.repo.create(dto));
  }

  findAll(phaseId?: number, resourceId?: number): Promise<Activity[]> {
    const where: any = {};
    if (phaseId) where.phaseId = phaseId;
    if (resourceId) where.resourceId = resourceId;
    return this.repo.find({ where, relations: ['resource', 'phase', 'phase.project', 'workDays', 'travels'] });
  }

  async findOne(id: number): Promise<Activity> {
    const a = await this.repo.findOne({
      where: { id },
      relations: ['resource', 'phase', 'phase.project', 'workDays', 'travels']
    });
    if (!a) throw new NotFoundException('Activité non trouvée');
    return a;
  }

  async update(id: number, dto: Partial<Activity>): Promise<Activity> {
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
