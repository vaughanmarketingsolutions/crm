import { Lead, LeadStatus, RoofType } from '../types';

const STORAGE_KEY = 'roofready_leads';

const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    phone: '555-0123',
    address: '123 Maple Dr, Springfield',
    status: LeadStatus.NEW,
    roofType: RoofType.ASPHALT,
    estimatedValue: 12000,
    notes: [
      { id: 'n1', content: 'Called asking about a leak in the master bedroom.', createdAt: new Date().toISOString(), author: 'System' }
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    squareFootage: 2400,
    damageDescription: "Missing shingles near chimney"
  },
  {
    id: '2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    phone: '555-0456',
    address: '456 Oak Ln, Springfield',
    status: LeadStatus.ESTIMATE_SCHEDULED,
    roofType: RoofType.METAL,
    estimatedValue: 28000,
    notes: [],
    createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    squareFootage: 3000,
    damageDescription: "Hail damage from last storm"
  },
  {
    id: '3',
    name: 'Charlie Davis',
    email: 'charlie@business.com',
    phone: '555-0789',
    address: '789 Pine St, Springfield',
    status: LeadStatus.WON,
    roofType: RoofType.FLAT,
    estimatedValue: 45000,
    notes: [],
    createdAt: new Date(Date.now() - 432000000).toISOString(), // 5 days ago
    squareFootage: 5000,
    damageDescription: "Aging TPO membrane, pooling water"
  }
];

export const getLeads = (): Lead[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_LEADS));
    return MOCK_LEADS;
  }
  return JSON.parse(stored);
};

export const saveLead = (lead: Lead): void => {
  const leads = getLeads();
  const existingIndex = leads.findIndex(l => l.id === lead.id);
  if (existingIndex >= 0) {
    leads[existingIndex] = lead;
  } else {
    leads.push(lead);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
};

export const deleteLead = (id: string): void => {
  const leads = getLeads().filter(l => l.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
};

export const getStats = () => {
  const leads = getLeads();
  const won = leads.filter(l => l.status === LeadStatus.WON);
  const totalValue = won.reduce((acc, curr) => acc + curr.estimatedValue, 0);
  
  return {
    totalLeads: leads.length,
    activeJobs: leads.filter(l => l.status === LeadStatus.WON || l.status === LeadStatus.ESTIMATE_SCHEDULED).length,
    projectedRevenue: totalValue,
    conversionRate: leads.length ? Math.round((won.length / leads.length) * 100) : 0
  };
};
