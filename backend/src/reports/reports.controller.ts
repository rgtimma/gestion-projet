import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private svc: ReportsService) {}

  @Get('projects/:id/missions-travels')
  getMissionsAndTravels(@Param('id', ParseIntPipe) id: number) {
    return this.svc.getMissionsAndTravels(id);
  }

  @Get('projects/:id/production-by-phase')
  getProductionByPhase(@Param('id', ParseIntPipe) id: number) {
    return this.svc.getProductionByPhase(id);
  }

  @Get('projects/:id/production-by-resource')
  getProductionByResource(@Param('id', ParseIntPipe) id: number) {
    return this.svc.getProductionByResource(id);
  }

  @Get('projects/:id/production-by-month')
  getProductionByMonth(@Param('id', ParseIntPipe) id: number) {
    return this.svc.getProductionByMonth(id);
  }

  @Get('projects/:id/tnf')
  getTnfReport(@Param('id', ParseIntPipe) id: number) {
    return this.svc.getTnfReport(id);
  }

  @Get('projects/:id/profitability')
  getProfitability(@Param('id', ParseIntPipe) id: number) {
    return this.svc.getProfitability(id);
  }

  @Get('resources')
  getResources() {
    return this.svc.getResources();
  }
}
