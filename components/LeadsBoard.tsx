import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { Lead, LeadStatus, RoofType } from '../types';
import { getLeads, saveLead } from '../services/store';
import LeadDetail from './LeadDetail';

const LeadsBoard: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [filter, setFilter] = useState('');

  const loadLeads = () => {
    setLeads(getLeads());
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleCreateNew = () => {
    const newLead: Lead = {
      id: Date.now().toString(),
      name: 'New Customer',
      email: '',
      phone: '',
      address: '',
      status: LeadStatus.NEW,
      roofType: RoofType.ASPHALT,
      estimatedValue: 0,
      notes: [],
      createdAt: new Date().toISOString()
    };
    saveLead(newLead);
    loadLeads();
    setSelectedLead(newLead);
  };

  const columns = [
    { title: 'New Leads', status: LeadStatus.NEW, color: 'border-blue-500' },
    { title: 'Contacted', status: LeadStatus.CONTACTED, color: 'border-yellow-500' },
    { title: 'Estimating', status: LeadStatus.ESTIMATE_SCHEDULED, color: 'border-orange-500' },
    { title: 'Closed Won', status: LeadStatus.WON, color: 'border-green-500' },
  ];

  const filteredLeads = leads.filter(l => 
    l.name.toLowerCase().includes(filter.toLowerCase()) || 
    l.address.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text"
            placeholder="Search leads by name or address..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        <button 
          onClick={handleCreateNew}
          className="flex items-center px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Lead
        </button>
      </div>

      {/* Board Layout */}
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex space-x-6 min-w-max h-full">
          {columns.map(col => {
            const columnLeads = filteredLeads.filter(l => l.status === col.status);
            return (
              <div key={col.status} className="w-80 flex-shrink-0 flex flex-col h-full bg-slate-50/50 rounded-xl border border-slate-200/60">
                <div className={`p-4 border-t-4 ${col.color} bg-white rounded-t-xl border-b border-slate-100`}>
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-slate-700">{col.title}</h3>
                    <span className="text-xs font-bold px-2 py-1 bg-slate-100 rounded-full text-slate-600">
                      {columnLeads.length}
                    </span>
                  </div>
                </div>
                
                <div className="p-3 space-y-3 overflow-y-auto flex-1 custom-scrollbar">
                  {columnLeads.map(lead => (
                    <div 
                      key={lead.id}
                      onClick={() => setSelectedLead(lead)}
                      className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 cursor-pointer hover:shadow-md hover:border-orange-200 transition-all group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-slate-800 group-hover:text-orange-600 transition-colors">{lead.name}</h4>
                        <span className="text-xs text-slate-400">
                          {new Date(lead.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-3 line-clamp-1">{lead.address}</p>
                      
                      <div className="flex items-center justify-between text-xs">
                         <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded">
                           {lead.roofType}
                         </span>
                         {lead.estimatedValue > 0 && (
                           <span className="font-semibold text-green-600">
                             ${lead.estimatedValue.toLocaleString()}
                           </span>
                         )}
                      </div>
                    </div>
                  ))}
                  {columnLeads.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-sm italic">
                      No leads
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {selectedLead && (
        <LeadDetail 
          lead={selectedLead} 
          onClose={() => setSelectedLead(null)} 
          onUpdate={loadLeads}
        />
      )}
    </div>
  );
};

export default LeadsBoard;
