export type RiskLevel = 'High' | 'Medium' | 'Low';

export type AlertStatus = 'New' | 'Acknowledged' | 'In progress' | 'Resolved';

export type PageId = 'overview' | 'village-detail' | 'alerts' | 'screening';

export interface WeeklyCasePoint {
  week: string;
  weekNumber: number;
  cases: number;
}

export interface ScreeningWeekPoint {
  week: string;
  weekNumber: number;
  eyeYellowingPct: number;
  urineBilirubinPct: number;
  feverPct: number;
  fatiguePct: number;
  screeningsCount: number;
}

export interface RiskDriver {
  label: string;
  contributionPct: number;
}

export interface Village {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  population: number;
  nearestHealthCenterKm: number;
  riskLevel: RiskLevel;
  riskScore: number;
  eyeYellowingIndex: number;
  urineBilirubinIndex: number;
  feverRate: number;
  fatigueRate: number;
  weeklyScreenings: number;
  weeklyCases: WeeklyCasePoint[];
  forecastCases: WeeklyCasePoint[];
  screeningHistory: ScreeningWeekPoint[];
  riskDrivers: RiskDriver[];
}

export interface AlertItem {
  id: string;
  villageId: string;
  villageName: string;
  riskLevel: RiskLevel;
  title: string;
  description: string;
  casesPer1000: number;
  dateLabel: string;
  isoDate: string;
  status: AlertStatus;
}

export interface OverviewSummary {
  totalVillages: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  highRiskDeltaText: string;
  mediumRiskDeltaText: string;
  lowRiskDeltaText: string;
  weekLabel: string;
  highRiskVillages: Village[];
}
