import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DollarSign, Users, Briefcase, TrendingUp } from 'lucide-react';
import { getStats, getLeads } from '../services/store';
import { DashboardStats, LeadStatus } from '../types';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const data = getStats();
    setStats(data);

    // Prepare chart data: Leads by Status
    const leads = getLeads();
    const statusCounts = Object.values(LeadStatus).map(status => ({
      name: status,
      count: leads.filter(l => l.status === status).length
    }));
    setChartData(statusCounts);
  }, []);

  if (!stats) return <div>Loading...</div>;

  const cards = [
    { title: 'Projected Revenue', value: `$${stats.projectedRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
    { title: 'Total Leads', value: stats.totalLeads, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { title: 'Active Jobs', value: stats.activeJobs, icon: Briefcase, color: 'text-orange-600', bg: 'bg-orange-100' },
    { title: 'Win Rate', value: `${stats.conversionRate}%`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center">
              <div className={`p-4 rounded-lg ${card.bg} mr-4`}>
                <Icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-sm text-slate-500 font-medium">{card.title}</p>
                <p className="text-2xl font-bold text-slate-800">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Pipeline Status</h2>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 12}} interval={0} angle={-15} textAnchor="end" height={60}/>
              <YAxis />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#f97316' : '#334155'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96 flex flex-col justify-center items-center text-center">
             <div className="p-6 bg-slate-50 rounded-full mb-4">
                 <Briefcase className="w-12 h-12 text-slate-300" />
             </div>
             <h3 className="text-lg font-medium text-slate-600">Recent Activity Log</h3>
             <p className="text-slate-400 text-sm mt-2">No recent system notifications.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
