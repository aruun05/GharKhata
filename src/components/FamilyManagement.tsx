import React, { useState } from 'react';
import { AppState, FamilyMember, Role, Language } from '../types';
import { translations } from '../utils/dummyData';
import { Users, UserPlus, KeyRound, Check, RefreshCw, Trash2 } from 'lucide-react';

interface FamilyManagementProps {
  state: AppState;
  language: Language;
  activeMemberId: string;
  onSwitchActiveMember: (id: string) => void;
  onAddFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
}

export default function FamilyManagement({ state, language, activeMemberId, onSwitchActiveMember, onAddFamilyMember }: FamilyManagementProps) {
  const t = translations[language];

  // Forms
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('Wife');

  // Calculations: Expenses grouped by family member
  const memberExpenses: { [key: string]: number } = {};
  state.expenses.forEach(exp => {
    memberExpenses[exp.recordedBy] = (memberExpenses[exp.recordedBy] || 0) + exp.amount;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    // Pick a neat random avatar from Unsplash
    const avatars = [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100'
    ];
    const randAvatar = avatars[Math.floor(Math.random() * avatars.length)];

    onAddFamilyMember({
      name,
      role,
      avatarUrl: randAvatar
    });

    setName('');
  };

  const activeMember = state.profile.familyMembers.find(m => m.id === activeMemberId);

  return (
    <div id="family-tab" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Active profile switch center (Left) */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b pb-2">
            <Users className="w-5 h-5 text-indigo-500" />
            <h4 className="font-bold text-slate-850 dark:text-white uppercase text-xs tracking-wider">
              Simulation Profile Switcher
            </h4>
          </div>

          <p className="text-[11px] text-slate-500">
            Click on any family profile to instantly log purchases directly on their behalf and load personalized permissions levels!
          </p>

          <div className="space-y-2.5">
            {state.profile.familyMembers.map(m => {
              const isActive = m.id === activeMemberId;
              return (
                <div 
                  key={m.id}
                  onClick={() => onSwitchActiveMember(m.id)}
                  className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${isActive ? 'border-indigo-500 bg-indigo-50/25 dark:bg-slate-950' : 'border-slate-100 dark:border-slate-850/60 bg-slate-50/40 dark:bg-slate-950/20 hover:border-slate-250'}`}
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={m.avatarUrl} 
                      className="w-9 h-9 rounded-full object-cover border-2 border-slate-200" 
                      alt={m.name} 
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h5 className="font-bold text-slate-800 dark:text-slate-100 text-xs">{m.name}</h5>
                      <p className="text-[9px] text-slate-500 uppercase font-semibold mt-0.5">{m.role}</p>
                    </div>
                  </div>
                  {isActive && (
                    <span className="text-[9px] bg-indigo-600 text-white font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Current profile privileges widget */}
        <div className="bg-linear-to-br from-indigo-50/50 to-white dark:from-slate-950 dark:to-slate-900 border border-slate-150 dark:border-slate-800/80 p-4 rounded-xl space-y-2">
          <h5 className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 uppercase">
            <KeyRound className="w-4 h-4 text-emerald-600" />
            Active Role Permissions
          </h5>
          <div className="text-[10px] text-slate-650 space-y-1 mt-2 font-medium">
            <p>• Account Name: <span className="font-bold">{activeMember?.name}</span></p>
            <p>• Current Security Clearance: <span className="font-bold text-emerald-600">{activeMember?.role === 'Admin' ? 'FULL LEGER ROOT ADMIN' : 'STANDARD WRITER'}</span></p>
            <p>• Ledger Action Code: <span className="font-mono text-slate-500">{activeMember?.id?.toUpperCase()}</span></p>
          </div>
        </div>
      </div>

      {/* Shared Expenses breakdown (Center) */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Spent by member comparisons card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs space-y-4">
          <h5 className="font-bold text-slate-850 dark:text-slate-200 text-xs tracking-wider uppercase border-b pb-2">
            Shared Family Expenditures Ledger Breakdown
          </h5>

          <div className="space-y-4.5">
            {state.profile.familyMembers.map(m => {
              const spentAmount = memberExpenses[m.name] || 0;
              const totalFamilyExpenses = state.expenses.reduce((sum, item) => sum + item.amount, 0) || 1;
              const ratioPercent = Math.min((spentAmount / totalFamilyExpenses) * 100, 100);

              return (
                <div key={m.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <img src={m.avatarUrl} className="w-6 h-6 rounded-full object-cover" alt="" referrerPolicy="no-referrer" />
                      <span className="font-bold text-slate-850 dark:text-slate-100">{m.name} ({m.role})</span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">₹{spentAmount.toLocaleString()} logged</span>
                  </div>

                  <div className="w-full bg-slate-100 dark:bg-slate-950 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${ratioPercent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Adding new member form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl shadow-xs space-y-4">
          <h5 className="font-bold text-slate-850 dark:text-slate-100 text-xs tracking-wider uppercase">
            Incorporate Family / House Member Profile
          </h5>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Member Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Suman Sharma"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Access Profile Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as Role)}
                  className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                >
                  <option value="Admin">Admin (Full Control)</option>
                  <option value="Husband">Husband</option>
                  <option value="Wife">Wife</option>
                  <option value="Child">Child (Limited Writers)</option>
                </select>
              </div>
            </div>

            <button 
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Add Member Profile
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
