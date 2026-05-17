import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Phase } from './phase.entity';

@Injectable()
export class PhasesService {
  constructor(@InjectRepository(Phase) private repo: Repository<Phase>) {}

  create(dto: Partial<Phase>): Promise<Phase> {
    return this.repo.save(this.repo.create(dto));
  }

  findAll(projectId?: number): Promise<Phase[]> {
    const where = projectId ? { projectId } : {};
    return this.repo.find({ where, relations: ['activities'] });
  }

  async findOne(id: number): Promise<Phase> {
    const p = await this.repo.findOne({ where: { id }, relations: ['activities', 'activities.resource'] });
    if (!p) throw new NotFoundException('Phase non trouvée');
    return p;
  }

  async update(id: number, dto: Partial<Phase>): Promise<Phase> {
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
