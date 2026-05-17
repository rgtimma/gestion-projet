import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './project.entity';

@Injectable()
export class ProjectsService {
  constructor(@InjectRepository(Project) private repo: Repository<Project>) {}

  create(dto: Partial<Project>): Promise<Project> {
    return this.repo.save(this.repo.create(dto));
  }

  findAll(): Promise<Project[]> {
    return this.repo.find({ relations: ['phases'] });
  }

  async findOne(id: number): Promise<Project> {
    const p = await this.repo.findOne({ where: { id }, relations: ['phases', 'phases.activities'] });
    if (!p) throw new NotFoundException('Projet non trouvé');
    return p;
  }

  async update(id: number, dto: Partial<Project>): Promise<Project> {
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
