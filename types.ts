export enum LeadStatus {
  NEW = 'New',
  CONTACTED = 'Contacted',
  ESTIMATE_SCHEDULED = 'Estimate Scheduled',
  PROPOSAL_SENT = 'Proposal Sent',
  WON = 'Job Won',
  LOST = 'Lost'
}

export enum RoofType {
  ASPHALT = 'Asphalt Shingle',
  METAL = 'Metal',
  TILE = 'Tile',
  FLAT = 'Flat/TPO',
  UNKNOWN = 'Unknown'
}

export interface Note {
  id: string;
  content: string;
  createdAt: string;
  author: string;
  isAiGenerated?: boolean;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: LeadStatus;
  roofType: RoofType;
  estimatedValue: number;
  notes: Note[];
  createdAt: string;
  squareFootage?: number;
  damageDescription?: string;
}

export interface DashboardStats {
  totalLeads: number;
  activeJobs: number;
  projectedRevenue: number;
  conversionRate: number;
}