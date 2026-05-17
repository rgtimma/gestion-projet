import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async create(dto: any): Promise<User> {
    const existing = await this.repo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email déjà utilisé');
    const password = await bcrypt.hash(dto.password as string, 10);
    const user = this.repo.create({ ...dto, password } as User);
    return this.repo.save(user) as Promise<User>;
  }

  findAll(): Promise<User[]> {
    return this.repo.find({ where: { isActive: true }, select: ['id', 'name', 'email', 'role', 'dailyRate', 'createdAt'] });
  }

  findOne(id: number): Promise<User | null> {
    return this.repo.findOne({ where: { id } });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email } });
  }

  async update(id: number, dto: any): Promise<User | null> {
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password as string, 10);
    }
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.repo.update(id, { isActive: false });
  }
}
