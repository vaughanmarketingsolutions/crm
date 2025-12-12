import React, { useState } from 'react';
import { X, Phone, Mail, MapPin, Sparkles, Send, FileText, Ruler } from 'lucide-react';
import { Lead, LeadStatus, Note, RoofType } from '../types';
import { generateEmailDraft, analyzeLeadNotes } from '../services/gemini';
import { saveLead } from '../services/store';

interface LeadDetailProps {
  lead: Lead;
  onClose: () => void;
  onUpdate: () => void;
}

const LeadDetail: React.FC<LeadDetailProps> = ({ lead, onClose, onUpdate }) => {
  const [currentLead, setCurrentLead] = useState<Lead>(lead);
  const [newNote, setNewNote] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState<string | null>(null);
  const [emailContext, setEmailContext] = useState('');

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const updated = { ...currentLead, status: e.target.value as LeadStatus };
    setCurrentLead(updated);
    saveLead(updated);
    onUpdate();
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const note: Note = {
      id: Date.now().toString(),
      content: newNote,
      createdAt: new Date().toISOString(),
      author: 'User'
    };
    const updated = { ...currentLead, notes: [note, ...currentLead.notes] };
    setCurrentLead(updated);
    saveLead(updated);
    setNewNote('');
    onUpdate();
  };

  const handleAiAnalysis = async () => {
    if (!newNote.trim()) return;
    setIsAiLoading(true);
    const analysis = await analyzeLeadNotes(newNote);
    
    const formattedAnalysis = `
AI ANALYSIS:
• Summary: ${analysis.summary}
• Sentiment: ${analysis.sentiment}
• Recommended Action: ${analysis.nextAction}
    `;

    const note: Note = {
      id: Date.now().toString(),
      content: formattedAnalysis.trim(),
      createdAt: new Date().toISOString(),
      author: 'RoofBot',
      isAiGenerated: true
    };

    const updated = { ...currentLead, notes: [note, ...currentLead.notes] };
    setCurrentLead(updated);
    saveLead(updated);
    setIsAiLoading(false);
    setNewNote(''); // Clear input if analyzed successfully
    onUpdate();
  };

  const handleGenerateEmail = async () => {
    setIsAiLoading(true);
    const draft = await generateEmailDraft(currentLead, emailContext || "Follow up on previous conversation.");
    setGeneratedEmail(draft);
    setIsAiLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex justify-end transition-opacity">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl overflow-y-auto animate-slide-in-right">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex justify-between items-start sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{currentLead.name}</h2>
            <div className="flex items-center text-slate-500 mt-1 space-x-4">
               <span className="flex items-center text-sm"><MapPin className="w-3 h-3 mr-1"/> {currentLead.address}</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          
          {/* Quick Actions / Status */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="w-full sm:w-auto">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Status</label>
              <select 
                value={currentLead.status} 
                onChange={handleStatusChange}
                className="w-full sm:w-48 bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block p-2.5"
              >
                {Object.values(LeadStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex space-x-2 w-full sm:w-auto justify-end">
               <a href={`tel:${currentLead.phone}`} className="p-2.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200">
                 <Phone className="w-5 h-5"/>
               </a>
               <a href={`mailto:${currentLead.email}`} className="p-2.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200">
                 <Mail className="w-5 h-5"/>
               </a>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4">
             <div className="p-4 border border-slate-100 rounded-lg">
                <div className="flex items-center mb-2 text-slate-500">
                   <Ruler className="w-4 h-4 mr-2" />
                   <span className="text-sm font-medium">Square Footage</span>
                </div>
                <div className="text-lg font-semibold">{currentLead.squareFootage?.toLocaleString() || 'N/A'} sq ft</div>
             </div>
             <div className="p-4 border border-slate-100 rounded-lg">
                <div className="flex items-center mb-2 text-slate-500">
                   <FileText className="w-4 h-4 mr-2" />
                   <span className="text-sm font-medium">Roof Type</span>
                </div>
                <div className="text-lg font-semibold">{currentLead.roofType}</div>
             </div>
          </div>

          {/* AI Email Generator */}
          <div className="border border-indigo-100 bg-indigo-50/50 rounded-xl p-5">
             <div className="flex items-center mb-3">
                <Sparkles className="w-5 h-5 text-indigo-600 mr-2" />
                <h3 className="font-semibold text-indigo-900">AI Communications</h3>
             </div>
             
             {!generatedEmail ? (
               <div className="space-y-3">
                 <textarea
                   className="w-full p-3 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
                   rows={2}
                   placeholder="Context for email (e.g., 'Apologize for delay, offer 5% discount')..."
                   value={emailContext}
                   onChange={(e) => setEmailContext(e.target.value)}
                 />
                 <button 
                   onClick={handleGenerateEmail}
                   disabled={isAiLoading}
                   className="flex items-center justify-center w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                 >
                   {isAiLoading ? 'Thinking...' : 'Draft Email to Customer'}
                 </button>
               </div>
             ) : (
               <div className="animate-fade-in">
                  <div className="bg-white p-4 rounded-lg border border-indigo-100 text-sm text-slate-700 whitespace-pre-wrap mb-3">
                    {generatedEmail}
                  </div>
                  <div className="flex space-x-3">
                    <button 
                      onClick={() => setGeneratedEmail(null)}
                      className="flex-1 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg text-sm font-medium"
                    >
                      Discard
                    </button>
                    <button 
                      onClick={() => {
                        window.open(`mailto:${currentLead.email}?body=${encodeURIComponent(generatedEmail)}`);
                      }}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium"
                    >
                      Open in Mail App
                    </button>
                  </div>
               </div>
             )}
          </div>

          {/* Notes Section */}
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-4">Activity & Notes</h3>
            <div className="mb-6">
               <textarea
                 className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-shadow resize-none"
                 rows={3}
                 placeholder="Add a note or paste call transcript..."
                 value={newNote}
                 onChange={(e) => setNewNote(e.target.value)}
               />
               <div className="flex mt-2 space-x-2">
                 <button 
                   onClick={handleAddNote}
                   className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-800 transition-colors"
                 >
                   Add Note
                 </button>
                 <button 
                   onClick={handleAiAnalysis}
                   disabled={!newNote.trim() || isAiLoading}
                   className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm hover:bg-orange-200 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   <Sparkles className="w-3 h-3 mr-2" />
                   Analyze with AI
                 </button>
               </div>
            </div>

            <div className="space-y-4">
              {currentLead.notes.length === 0 && <p className="text-slate-400 text-sm text-center py-4">No notes yet.</p>}
              {currentLead.notes.map((note) => (
                <div key={note.id} className={`p-4 rounded-lg border ${note.isAiGenerated ? 'bg-orange-50 border-orange-100' : 'bg-white border-slate-100'}`}>
                   <div className="flex justify-between items-center mb-2">
                      <span className={`text-xs font-bold uppercase tracking-wider ${note.isAiGenerated ? 'text-orange-600' : 'text-slate-600'}`}>
                        {note.author}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(note.createdAt).toLocaleString()}
                      </span>
                   </div>
                   <p className="text-sm text-slate-700 whitespace-pre-line">{note.content}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LeadDetail;
