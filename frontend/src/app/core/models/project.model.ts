import { User } from './user.model';

export type ProjectStatus = 'planifie' | 'en_cours' | 'termine' | 'suspendu';

export interface Project {
  id: number;
  name: string;
  client: string;
  description?: string;
  contractAmount: number;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  projectManager?: string;
  phases?: Phase[];
  createdAt?: string;
}

export interface Phase {
  id: number;
  name: string;
  description?: string;
  orderIndex: number;
  startDate: string;
  endDate: string;
  projectId: number;
  activities?: Activity[];
  createdAt?: string;
}

export type ActivityStatus = 'planifie' | 'en_cours' | 'termine' | 'suspendu';

export interface Activity {
  id: number;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: ActivityStatus;
  hasImpediment: boolean;
  impedimentDescription?: string;
  phaseId: number;
  phase?: Phase;
  resourceId: number;
  resource?: User;
  workDays?: WorkDay[];
  travels?: Travel[];
  createdAt?: string;
}

export type DayType = 'weekday' | 'weekend';

export interface WorkDay {
  id: number;
  workDate: string;
  dayType: DayType;
  isBillable: boolean;
  isTnf: boolean;
  billableDays: number;
  givesRecoveryDay: boolean;
  notes?: string;
  activityId: number;
}

export interface Travel {
  id: number;
  departureDate: string;
  returnDate: string;
  isDepartureBilled: boolean;
  departureBillableDays: number;
  isReturnBilled: boolean;
  returnBillableDays: number;
  returnGivesRecoveryDay: boolean;
  isDepartureTnf: boolean;
  ticketCost: number;
  accommodationCost: number;
  notes?: string;
  activityId: number;
}

export interface Estimation {
  id: number;
  projectId: number;
  phaseId?: number;
  phase?: Phase;
  resourceId: number;
  resource?: User;
  estimatedDays: number;
  notes?: string;
}

export type ReportType = 'rapport' | 'commentaire' | 'alerte';

export interface MissionReport {
  id: number;
  reportType: ReportType;
  content: string;
  activityId: number;
  authorId: number;
  author?: User;
  createdAt: string;
}
