import { Controller, Get, Post, Delete, Body, Param, ParseIntPipe, UseGuards, Query, Request } from '@nestjs/common';
import { MissionReportsService } from './mission-reports.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('mission-reports')
@UseGuards(JwtAuthGuard)
export class MissionReportsController {
  constructor(private svc: MissionReportsService) {}

  @Post()
  create(@Body() dto: any, @Request() req: any) {
    return this.svc.create({ ...dto, authorId: req.user.id });
  }

  @Get()
  findByActivity(@Query('activityId') activityId: string) {
    return this.svc.findByActivity(+activityId);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
}
