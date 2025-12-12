import React, { useState } from 'react';
import { Calculator, Sparkles, RefreshCcw } from 'lucide-react';
import { estimateRoofJob } from '../services/gemini';
import { RoofType } from '../types';

const Estimator: React.FC = () => {
  const [sqFt, setSqFt] = useState<number>(2500);
  const [type, setType] = useState<RoofType>(RoofType.ASPHALT);
  const [damage, setDamage] = useState('');
  const [estimate, setEstimate] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEstimate = async () => {
    setLoading(true);
    const result = await estimateRoofJob(sqFt, type, damage || "Standard replacement");
    setEstimate(result);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 flex items-center">
            <Calculator className="w-6 h-6 mr-2 text-orange-500"/>
            Quick Estimate Generator
          </h2>
          <p className="text-slate-500 mt-1">Use AI to get a rough ballpark for customer inquiries before the site visit.</p>
        </div>
        
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Roof Size (sq ft)</label>
              <input 
                type="number"
                value={sqFt}
                onChange={(e) => setSqFt(Number(e.target.value))}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Material Type</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as RoofType)}
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
              >
                {Object.values(RoofType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Damage / Notes</label>
              <textarea 
                value={damage}
                onChange={(e) => setDamage(e.target.value)}
                placeholder="e.g. Steep slope, 2 layers to tear off, chimney flashing needed..."
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                rows={4}
              />
            </div>

            <button 
              onClick={handleEstimate}
              disabled={loading}
              className="w-full py-3 bg-slate-900 text-white font-semibold rounded-lg hover:bg-slate-800 transition-all flex justify-center items-center disabled:opacity-70"
            >
              {loading ? (
                <RefreshCcw className="w-5 h-5 animate-spin mr-2"/>
              ) : (
                <Sparkles className="w-5 h-5 mr-2 text-orange-400"/>
              )}
              {loading ? "Generating..." : "Generate AI Estimate"}
            </button>
          </div>

          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
             <h3 className="text-lg font-semibold text-slate-700 mb-4">Estimate Result</h3>
             
             {!estimate ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[200px]">
                 <Calculator className="w-12 h-12 mb-3 opacity-20" />
                 <p>Enter details and click generate</p>
               </div>
             ) : (
               <div className="prose prose-sm prose-slate max-w-none">
                 <div className="whitespace-pre-wrap font-medium text-slate-700">{estimate}</div>
                 <div className="mt-6 pt-4 border-t border-slate-200 text-xs text-slate-500 italic">
                   Disclaimer: This is an AI-generated approximation based on national averages. Always perform a physical inspection before providing a binding quote.
                 </div>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Estimator;
