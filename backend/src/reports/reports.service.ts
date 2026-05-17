import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Activity } from '../activities/activity.entity';
import { WorkDay } from '../work-days/work-day.entity';
import { Travel } from '../travels/travel.entity';
import { Estimation } from '../estimations/estimation.entity';
import { User } from '../users/user.entity';
import { Phase } from '../phases/phase.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Activity) private actRepo: Repository<Activity>,
    @InjectRepository(WorkDay) private wdRepo: Repository<WorkDay>,
    @InjectRepository(Travel) private travelRepo: Repository<Travel>,
    @InjectRepository(Estimation) private estRepo: Repository<Estimation>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Phase) private phaseRepo: Repository<Phase>,
  ) {}

  // Report 1: List of missions and travels for a project
  async getMissionsAndTravels(projectId: number) {
    const activities = await this.actRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.resource', 'resource')
      .leftJoinAndSelect('a.phase', 'phase')
      .leftJoinAndSelect('a.travels', 'travels')
      .leftJoinAndSelect('a.workDays', 'workDays')
      .where('phase.project_id = :projectId', { projectId })
      .orderBy('phase.orderIndex', 'ASC')
      .addOrderBy('a.startDate', 'ASC')
      .getMany();
    return activities;
  }

  // Report 2: Production by phase
  async getProductionByPhase(projectId: number) {
    const phases = await this.phaseRepo.find({
      where: { projectId },
      relations: ['activities', 'activities.workDays', 'activities.travels', 'activities.resource'],
    });

    return phases.map(phase => {
      let billableDays = 0;
      let tnfDays = 0;
      let travelCosts = 0;
      let revenue = 0;

      phase.activities.forEach(activity => {
        activity.workDays.forEach(wd => {
          if (wd.isBillable) {
            billableDays += +wd.billableDays;
            revenue += +wd.billableDays * +activity.resource.dailyRate;
          } else {
            tnfDays += +wd.billableDays;
          }
        });
        activity.travels.forEach(t => {
          if (t.isDepartureBilled) {
            billableDays += +t.departureBillableDays;
            revenue += +t.departureBillableDays * +activity.resource.dailyRate;
          } else if (t.isDepartureTnf) {
            tnfDays += +t.departureBillableDays || 1;
          }
          if (t.isReturnBilled) {
            billableDays += +t.returnBillableDays;
            revenue += +t.returnBillableDays * +activity.resource.dailyRate;
          }
          travelCosts += +t.ticketCost + +t.accommodationCost;
        });
      });

      return { phase: { id: phase.id, name: phase.name }, billableDays, tnfDays, travelCosts, revenue };
    });
  }

  // Report 3: Production by resource
  async getProductionByResource(projectId: number) {
    const activities = await this.actRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.resource', 'resource')
      .leftJoinAndSelect('a.workDays', 'workDays')
      .leftJoinAndSelect('a.travels', 'travels')
      .leftJoinAndSelect('a.phase', 'phase')
      .where('phase.project_id = :projectId', { projectId })
      .getMany();

    const byResource: Record<number, any> = {};

    activities.forEach(activity => {
      const rid = activity.resourceId;
      if (!byResource[rid]) {
        byResource[rid] = {
          resource: { id: activity.resource.id, name: activity.resource.name, role: activity.resource.role, dailyRate: activity.resource.dailyRate },
          billableDays: 0, tnfDays: 0, travelCosts: 0, revenue: 0, recoveryDays: 0,
        };
      }
      const r = byResource[rid];
      activity.workDays.forEach(wd => {
        if (wd.isBillable) {
          r.billableDays += +wd.billableDays;
          r.revenue += +wd.billableDays * +activity.resource.dailyRate;
        } else {
          r.tnfDays += +wd.billableDays;
        }
        if (wd.givesRecoveryDay) r.recoveryDays += 1;
      });
      activity.travels.forEach(t => {
        if (t.isDepartureBilled) {
          r.billableDays += +t.departureBillableDays;
          r.revenue += +t.departureBillableDays * +activity.resource.dailyRate;
        } else if (t.isDepartureTnf) {
          r.tnfDays += 1;
        }
        if (t.isReturnBilled) {
          r.billableDays += +t.returnBillableDays;
          r.revenue += +t.returnBillableDays * +activity.resource.dailyRate;
        }
        if (t.returnGivesRecoveryDay) r.recoveryDays += 1;
        r.travelCosts += +t.ticketCost + +t.accommodationCost;
      });
    });

    return Object.values(byResource);
  }

  // Report 4: Production by month
  async getProductionByMonth(projectId: number) {
    const activities = await this.actRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.resource', 'resource')
      .leftJoinAndSelect('a.workDays', 'workDays')
      .leftJoinAndSelect('a.travels', 'travels')
      .leftJoinAndSelect('a.phase', 'phase')
      .where('phase.project_id = :projectId', { projectId })
      .getMany();

    const byMonth: Record<string, any> = {};

    activities.forEach(activity => {
      activity.workDays.forEach(wd => {
        const key = new Date(wd.workDate).toISOString().slice(0, 7); // YYYY-MM
        if (!byMonth[key]) byMonth[key] = { month: key, billableDays: 0, tnfDays: 0, revenue: 0 };
        if (wd.isBillable) {
          byMonth[key].billableDays += +wd.billableDays;
          byMonth[key].revenue += +wd.billableDays * +activity.resource.dailyRate;
        } else {
          byMonth[key].tnfDays += +wd.billableDays;
        }
      });
      activity.travels.forEach(t => {
        const key = new Date(t.departureDate).toISOString().slice(0, 7);
        if (!byMonth[key]) byMonth[key] = { month: key, billableDays: 0, tnfDays: 0, revenue: 0 };
        if (t.isDepartureBilled) {
          byMonth[key].billableDays += +t.departureBillableDays;
          byMonth[key].revenue += +t.departureBillableDays * +activity.resource.dailyRate;
        } else if (t.isDepartureTnf) {
          byMonth[key].tnfDays += 1;
        }
      });
    });

    return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month));
  }

  // Report 5: TNF by phase and resource
  async getTnfReport(projectId: number) {
    const activities = await this.actRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.resource', 'resource')
      .leftJoinAndSelect('a.workDays', 'workDays')
      .leftJoinAndSelect('a.travels', 'travels')
      .leftJoinAndSelect('a.phase', 'phase')
      .where('phase.project_id = :projectId', { projectId })
      .getMany();

    const byPhase: Record<number, any> = {};
    const byResource: Record<number, any> = {};

    activities.forEach(activity => {
      const phaseId = activity.phaseId;
      const rid = activity.resourceId;
      if (!byPhase[phaseId]) byPhase[phaseId] = { phase: activity.phase.name, tnfDays: 0 };
      if (!byResource[rid]) byResource[rid] = { resource: activity.resource.name, tnfDays: 0 };

      activity.workDays.filter(wd => wd.isTnf).forEach(wd => {
        byPhase[phaseId].tnfDays += +wd.billableDays;
        byResource[rid].tnfDays += +wd.billableDays;
      });
      activity.travels.filter(t => t.isDepartureTnf).forEach(() => {
        byPhase[phaseId].tnfDays += 1;
        byResource[rid].tnfDays += 1;
      });
    });

    return { byPhase: Object.values(byPhase), byResource: Object.values(byResource) };
  }

  // Report 6: Project profitability
  async getProfitability(projectId: number) {
    const activities = await this.actRepo.createQueryBuilder('a')
      .leftJoinAndSelect('a.resource', 'resource')
      .leftJoinAndSelect('a.workDays', 'workDays')
      .leftJoinAndSelect('a.travels', 'travels')
      .leftJoinAndSelect('a.phase', 'phase')
      .where('phase.project_id = :projectId', { projectId })
      .getMany();

    const estimations = await this.estRepo.find({ where: { projectId }, relations: ['resource'] });

    let totalBillableDays = 0;
    let totalRevenue = 0;
    let totalTravelCosts = 0;
    let totalTnfDays = 0;
    let estimatedDays = 0;
    let estimatedRevenue = 0;

    activities.forEach(activity => {
      activity.workDays.forEach(wd => {
        if (wd.isBillable) {
          totalBillableDays += +wd.billableDays;
          totalRevenue += +wd.billableDays * +activity.resource.dailyRate;
        } else {
          totalTnfDays += +wd.billableDays;
        }
      });
      activity.travels.forEach(t => {
        if (t.isDepartureBilled) {
          totalBillableDays += +t.departureBillableDays;
          totalRevenue += +t.departureBillableDays * +activity.resource.dailyRate;
        } else if (t.isDepartureTnf) {
          totalTnfDays += 1;
        }
        if (t.isReturnBilled) {
          totalBillableDays += +t.returnBillableDays;
          totalRevenue += +t.returnBillableDays * +activity.resource.dailyRate;
        }
        totalTravelCosts += +t.ticketCost + +t.accommodationCost;
      });
    });

    estimations.forEach(e => {
      estimatedDays += +e.estimatedDays;
      estimatedRevenue += +e.estimatedDays * +e.resource.dailyRate;
    });

    // contractAmount from project
    const phase = await this.phaseRepo.findOne({ where: { projectId }, relations: ['project'] });
    const contractAmount = phase?.project?.contractAmount ?? 0;

    const netRevenue = totalRevenue - totalTravelCosts;
    const profitMargin = contractAmount > 0 ? ((+contractAmount - totalTravelCosts) / +contractAmount) * 100 : null;

    return {
      contractAmount,
      totalBillableDays,
      totalRevenue,
      totalTravelCosts,
      totalTnfDays,
      netRevenue,
      profitMargin,
      estimatedDays,
      estimatedRevenue,
      realVsEstimated: totalBillableDays - estimatedDays,
    };
  }

  // Report: Resources list
  async getResources() {
    return this.userRepo.find({
      where: { isActive: true },
      select: ['id', 'name', 'email', 'role', 'dailyRate'],
    });
  }
}
