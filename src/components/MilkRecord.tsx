import React, { useState, useEffect } from 'react';
import { AppState, MilkRecord, Language } from '../types';
import { translations } from '../utils/dummyData';
import { Plus, Coffee, Calendar, DollarSign, PenTool, CheckCircle, Trash2 } from 'lucide-react';

interface MilkRecordProps {
  state: AppState;
  language: Language;
  onAddMilkEntry: (entry: Omit<MilkRecord, 'id'>) => void;
  onDeleteMilkEntry: (id: string) => void;
  onSettleMilkEntry: (id: string) => void;
}

export default function MilkRecordModule({ state, language, onAddMilkEntry, onDeleteMilkEntry, onSettleMilkEntry }: MilkRecordProps) {
  const t = translations[language];

  // Form states
  const [vendorName, setVendorName] = useState('Rajesh Dairy');
  const [quantity, setQuantity] = useState('1.5');
  const [ratePerLiter, setRatePerLiter] = useState('65');
  const [paidAmount, setPaidAmount] = useState('0');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Compute values dynamically on input edits
  const qVal = parseFloat(quantity) || 0;
  const rVal = parseFloat(ratePerLiter) || 0;
  const totalAmount = parseFloat((qVal * rVal).toFixed(2));
  
  const pVal = parseFloat(paidAmount) || 0;
  const pendingAmount = parseFloat((totalAmount - pVal).toFixed(2));

  // Totals calculations for the reports widget
  const totalLiters = state.milkRecords.reduce((sum, r) => sum + r.quantity, 0);
  const totalCost = state.milkRecords.reduce((sum, r) => sum + (r.quantity * r.ratePerLiter), 0);
  const totalPaid = state.milkRecords.reduce((sum, r) => sum + r.paidAmount, 0);
  const totalPending = state.milkRecords.reduce((sum, r) => sum + r.pendingAmount, 0);

  // Vendor lists for summarizing
  const vendorSummary: { [key: string]: { qty: number; cost: number; pending: number } } = {};
  state.milkRecords.forEach(r => {
    if (!vendorSummary[r.vendorName]) {
      vendorSummary[r.vendorName] = { qty: 0, cost: 0, pending: 0 };
    }
    vendorSummary[r.vendorName].qty += r.quantity;
    vendorSummary[r.vendorName].cost += r.quantity * r.ratePerLiter;
    vendorSummary[r.vendorName].pending += r.pendingAmount;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName || qVal <= 0 || rVal <= 0) return;

    onAddMilkEntry({
      vendorName,
      quantity: qVal,
      ratePerLiter: rVal,
      paidAmount: pVal,
      pendingAmount: pendingAmount >= 0 ? pendingAmount : 0,
      date
    });

    // Reset input amounts, leave vendor/rate for easier daily repeating
    setPaidAmount('0');
  };

  return (
    <div id="milk-tab" className="space-y-6">
      
      {/* 1. Header Summaries Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/85">
          <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">
            {language === 'HI' ? 'कुल दूध की मात्रा' : 'Total Litres Logged'}
          </p>
          <h3 className="text-xl font-bold mt-1 text-slate-800 dark:text-white flex items-center gap-2">
            <Coffee className="w-5 h-5 text-indigo-500" />
            {totalLiters.toFixed(1)} L
          </h3>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/85">
          <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">
            {language === 'HI' ? 'कुल देय राशि' : 'Total Accrued Cost'}
          </p>
          <h3 className="text-xl font-bold mt-1 text-slate-800 dark:text-white">
            ₹{totalCost.toFixed(1)}
          </h3>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/85">
          <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">
            {language === 'HI' ? 'कुल भुगतान' : 'Total Paid Clean'}
          </p>
          <h3 className="text-xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
            ₹{totalPaid.toFixed(1)}
          </h3>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/85">
          <p className="text-[10px] font-bold text-slate-450 uppercase tracking-widest">
            {language === 'HI' ? 'कुल लंबित बकाया' : 'Total Pending Balance'}
          </p>
          <h3 className="text-xl font-bold mt-1 text-red-500 dark:text-red-400">
            ₹{totalPending.toFixed(1)}
          </h3>
        </div>
      </div>

      {/* Main split: Input form + log ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Input Form Column */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl shadow-xs space-y-4">
            <h4 className="font-bold text-slate-850 dark:text-white flex items-center gap-2 text-sm uppercase">
              <Plus className="w-4 h-4 text-indigo-500" />
              {t.addMilkEntry}
            </h4>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.vendor}</label>
                <input 
                  type="text" 
                  required
                  value={vendorName}
                  onChange={e => setVendorName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.quantity}</label>
                  <input 
                    type="number" 
                    step="0.1"
                    required
                    value={quantity}
                    onChange={e => setQuantity(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.ratePrice}</label>
                  <input 
                    type="number" 
                    required
                    value={ratePerLiter}
                    onChange={e => setRatePerLiter(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Dynamic Auto calculations display */}
              <div className="bg-indigo-50/40 dark:bg-indigo-950/20 p-3 rounded-lg border border-indigo-100/50 dark:border-indigo-900/30 space-y-1">
                <div className="flex justify-between text-slate-600 dark:text-slate-400 font-semibold">
                  <span>Calculated Total:</span>
                  <span className="font-bold text-slate-900 dark:text-white">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-rose-600 dark:text-rose-450">
                  <span>To Be Pending:</span>
                  <span className="font-bold">₹{pendingAmount >= 0 ? pendingAmount : 0}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.paidAmount}</label>
                  <input 
                    type="number" 
                    step="0.1"
                    required
                    value={paidAmount}
                    onChange={e => setPaidAmount(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-semibold text-emerald-600"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.date}</label>
                  <input 
                    type="date" 
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer select-none"
              >
                {language === 'HI' ? 'प्रविष्टि सहेजें' : 'Log Milk Delivery'}
              </button>
            </form>
          </div>

          {/* Clean Vendor-wise Summary Widget */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/85 p-4 rounded-xl space-y-3.5">
            <h5 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800/60 pb-2">
              {language === 'HI' ? 'विक्रेता वार रिपोर्ट' : 'Vendor-wise Balance Sheet'}
            </h5>
            <div className="space-y-2.5 text-xs">
              {Object.entries(vendorSummary).map(([vendor, summary]) => (
                <div key={vendor} className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-250 truncate">{vendor}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{summary.qty.toFixed(1)} L Total volume</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900 dark:text-white">₹{summary.cost.toLocaleString()}</p>
                    {summary.pending > 0 ? (
                      <p className="text-[9px] text-red-500 font-bold">₹{summary.pending.toLocaleString()} Unpaid</p>
                    ) : (
                      <p className="text-[9px] text-emerald-600 font-bold">Fully Cleared</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Deliveries Log Ledger Column */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3 mb-3">
              <h5 className="font-bold text-slate-850 dark:text-slate-200 text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-450" />
                {t.totalCalculations}
              </h5>
              <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 px-2.5 py-0.5 rounded-md font-bold">
                Daily Ledger History
              </span>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {state.milkRecords.length > 0 ? (
                state.milkRecords.map(item => (
                  <div 
                    key={item.id} 
                    className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850/60 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-linear-to-tr from-amber-50 to-orange-100 dark:from-amber-950/30 dark:to-orange-950/30 text-amber-700 dark:text-amber-500 rounded-lg flex items-center justify-center font-bold text-xs shrink-0">
                        {item.quantity}L
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="font-bold text-slate-800 dark:text-slate-100 text-xs">{item.vendorName}</p>
                          <span className="text-[9px] text-slate-500">₹{item.ratePerLiter}/L</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5">Date: {item.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-5 border-t md:border-t-0 border-slate-200/50 pt-2.5 md:pt-0">
                      <div className="text-left md:text-right text-xs">
                        <p className="font-bold text-slate-900 dark:text-white">Total: ₹{item.quantity * item.ratePerLiter}</p>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[10px]">
                          <span className="text-emerald-600 font-semibold">Paid: ₹{item.paidAmount}</span>
                          <span>•</span>
                          <span className={item.pendingAmount > 0 ? 'text-red-500 font-bold' : 'text-emerald-600 font-semibold'}>
                            Due: ₹{item.pendingAmount}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.pendingAmount > 0 && (
                          <button
                            onClick={() => onSettleMilkEntry(item.id)}
                            title="Settle full balance"
                            className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-white text-[10px] font-bold rounded-md transition-colors cursor-pointer"
                          >
                            Settle
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteMilkEntry(item.id)}
                          className="p-1.5 bg-red-100/10 hover:bg-red-500/10 text-red-500 rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No milk delivers recorded so far. Use the left form to enter daily dairy deliveries.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
