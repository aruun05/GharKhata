import React, { useState } from 'react';
import { AppState, VegetableRecord, Language } from '../types';
import { translations } from '../utils/dummyData';
import { Plus, Leaf, Calendar, ListFilter, TrendingUp, Info, Trash2 } from 'lucide-react';

interface VegetableRecordProps {
  state: AppState;
  language: Language;
  onAddVegEntry: (entry: Omit<VegetableRecord, 'id'>) => void;
  onDeleteVegEntry: (id: string) => void;
}

export default function VegetableRecordModule({ state, language, onAddVegEntry, onDeleteVegEntry }: VegetableRecordProps) {
  const t = translations[language];

  // Forms
  const [shopName, setShopName] = useState('Sharma Vegetable Stall');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [tempPhoto, setTempPhoto] = useState<string | null>(null);

  // Vegetable Budget comparison
  const vegBudget = state.budgets.find(b => b.category === 'Vegetable')?.limitAmount || 1500;
  const totalVegSpent = state.vegetableRecords.reduce((sum, r) => sum + r.amount, 0);
  const percentageSpent = Math.min((totalVegSpent / vegBudget) * 100, 100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    onAddVegEntry({
      shopName,
      amount: parseFloat(amount),
      date,
      notes,
      photoUrl: tempPhoto || undefined
    });

    setAmount('');
    setNotes('');
    setTempPhoto(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div id="vegetables-tab" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Column 1: Input & Receipt Attach Form */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <Leaf className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-850 dark:text-white uppercase text-xs tracking-wider">
              {t.vegetableLog}
            </h4>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.amount}</label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                <input 
                  type="number"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl text-slate-900 dark:text-white font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.shopName}</label>
              <input 
                type="text"
                required
                value={shopName}
                onChange={e => setShopName(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.date}</label>
                <input 
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.notes}</label>
              <textarea 
                rows={2}
                placeholder="List of veggies, rate details e.g. Onion 2kg, Potato"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl text-slate-900 dark:text-white resize-none"
              />
            </div>

            {/* Receipt upload placeholder */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Shop Receipt / Photo of Bill</label>
              <div className="mt-1 flex items-center gap-3">
                <div className="relative overflow-hidden cursor-pointer bg-slate-100 hover:bg-slate-200 dark:bg-slate-950 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-xl text-center flex-1">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">Click to attach photo</span>
                </div>
                {tempPhoto && (
                  <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-300">
                    <img src={tempPhoto} className="w-full h-full object-cover" alt="receipt preview" referrerPolicy="no-referrer" />
                  </div>
                )}
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl cursor-pointer"
            >
              {language === 'HI' ? 'सब्जी खर्च दर्ज करें' : 'Log Vegetable Cost'}
            </button>
          </form>
        </div>
      </div>

      {/* Columns 2-3: Analysis & Table Ledger List */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Vegetable Analysis panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 p-5 rounded-2xl shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <h5 className="font-bold text-slate-850 dark:text-slate-200 text-xs tracking-wider uppercase">
              {language === 'HI' ? 'सब्जी बजट एवं खर्च विश्लेषण' : 'Vegetable Budget Comparison (KPI)'}
            </h5>
            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
              Month to Date
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850/50">
              <p className="text-[10px] text-slate-500 font-bold">SUM SPENT</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-white">₹{totalVegSpent.toLocaleString()}</h3>
            </div>
            <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850/50">
              <p className="text-[10px] text-slate-500 font-bold">MONTHLY TARGET LIMIT</p>
              <h3 className="text-xl font-bold mt-1 text-slate-850 dark:text-white">₹{vegBudget.toLocaleString()}</h3>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-500">
              <span>{language === 'HI' ? 'बजट प्रयुक्त: ' : 'Budget Utilization: '}{percentageSpent.toFixed(0)}%</span>
              <span>₹{vegBudget - totalVegSpent} left</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-950 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${percentageSpent > 90 ? 'bg-rose-500' : percentageSpent > 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                style={{ width: `${percentageSpent}%` }}
              ></div>
            </div>
          </div>

          {percentageSpent > 85 && (
            <p className="text-[11px] text-amber-600 flex items-center gap-1.5 font-medium">
              <Info className="w-4 h-4 text-amber-500" />
              Overspending Warning: You have utilized more than 85% of vegetable budget with dates remaining.
            </p>
          )}
        </div>

        {/* History Ledger List */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3">
            <h5 className="font-bold text-slate-850 dark:text-slate-100 text-xs tracking-wider uppercase">
              {language === 'HI' ? 'सब्ज़ी खरीद इतिहास' : 'Purchase History - Veg. Log'}
            </h5>
            <span className="text-[10px] text-slate-500 font-bold">Showing {state.vegetableRecords.length} records</span>
          </div>

          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {state.vegetableRecords.length > 0 ? (
              state.vegetableRecords.map(item => (
                <div 
                  key={item.id}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850/60 p-3 rounded-xl flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 bg-emerald-100/40 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center font-bold text-xs shrink-0">
                      <Leaf className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">{item.shopName}</p>
                      {item.notes && <p className="text-xs text-slate-500 mt-0.5 truncate">{item.notes}</p>}
                      <p className="text-[10px] text-slate-500 mt-1">{item.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 pl-3">
                    <span className="text-xs font-bold text-slate-950 dark:text-white">₹{item.amount}</span>
                    {item.photoUrl && (
                      <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md px-1.5 py-0.5 font-bold uppercase shrink-0">
                        Bill
                      </span>
                    )}
                    <button 
                      onClick={() => onDeleteVegEntry(item.id)}
                      className="p-1.5 bg-red-100/10 hover:bg-red-500/10 text-red-500 rounded-lg cursor-pointer transition-colors text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                No vegetable entries recorded so far. Use the left logging form to insert veg bills.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
