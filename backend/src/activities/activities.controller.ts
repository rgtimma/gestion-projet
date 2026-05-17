import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('activities')
@UseGuards(JwtAuthGuard)
export class ActivitiesController {
  constructor(private svc: ActivitiesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('chef_projet')
  create(@Body() dto: any) { return this.svc.create(dto); }

  @Get()
  findAll(@Query('phaseId') phaseId?: string, @Query('resourceId') resourceId?: string) {
    return this.svc.findAll(phaseId ? +phaseId : undefined, resourceId ? +resourceId : undefined);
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
