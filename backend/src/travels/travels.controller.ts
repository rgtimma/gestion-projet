import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { TravelsService } from './travels.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('travels')
@UseGuards(JwtAuthGuard)
export class TravelsController {
  constructor(private svc: TravelsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('chef_projet')
  create(@Body() dto: any) { return this.svc.create(dto); }

  @Get()
  findByActivity(@Query('activityId') activityId: string) {
    return this.svc.findByActivity(+activityId);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('chef_projet')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) { return this.svc.update(id, dto); }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('chef_projet')
  remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
}
