import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { PhasesService } from './phases.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('phases')
@UseGuards(JwtAuthGuard)
export class PhasesController {
  constructor(private svc: PhasesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('chef_projet')
  create(@Body() dto: any) { return this.svc.create(dto); }

  @Get()
  findAll(@Query('projectId') projectId?: string) {
    return this.svc.findAll(projectId ? +projectId : undefined);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) { return this.svc.findOne(id); }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('chef_projet')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) { return this.svc.update(id, dto); }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('chef_projet')
  remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
}
