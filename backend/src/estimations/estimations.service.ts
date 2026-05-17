import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estimation } from './estimation.entity';

@Injectable()
export class EstimationsService {
  constructor(@InjectRepository(Estimation) private repo: Repository<Estimation>) {}

  create(dto: Partial<Estimation>): Promise<Estimation> {
    return this.repo.save(this.repo.create(dto));
  }

  findAll(projectId?: number): Promise<Estimation[]> {
    const where = projectId ? { projectId } : {};
    return this.repo.find({ where, relations: ['resource', 'phase', 'project'] });
  }

  async update(id: number, dto: Partial<Estimation>): Promise<Estimation | null> {
    await this.repo.update(id, dto);
    return this.repo.findOne({ where: { id }, relations: ['resource', 'phase', 'project'] });
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
