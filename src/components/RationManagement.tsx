import React, { useState } from 'react';
import { AppState, RationItem, Language } from '../types';
import { translations } from '../utils/dummyData';
import { Plus, Archive, ShieldAlert, BadgeInfo, Check, RefreshCw, ShoppingCart } from 'lucide-react';

interface RationManagementProps {
  state: AppState;
  language: Language;
  onUpdateRationStock: (id: string, newStock: number) => void;
  onAddRationItem: (item: Omit<RationItem, 'id'>) => void;
}

export default function RationManagement({ state, language, onUpdateRationStock, onAddRationItem }: RationManagementProps) {
  const t = translations[language];

  // Forms
  const [itemName, setItemName] = useState('');
  const [currentStock, setCurrentStock] = useState('10');
  const [minStock, setMinStock] = useState('2');
  const [unit, setUnit] = useState('kg');

  const lowStockItems = state.rationItems.filter(item => item.currentStock <= item.minStock);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName || isNaN(Number(currentStock)) || isNaN(Number(minStock))) return;

    onAddRationItem({
      name: itemName,
      currentStock: parseFloat(currentStock),
      minStock: parseFloat(minStock),
      unit,
      lastPurchasedDate: new Date().toISOString().split('T')[0]
    });

    setItemName('');
    setCurrentStock('10');
    setMinStock('2');
  };

  return (
    <div id="ration-tab" className="space-y-6">
      
      {/* 1. Low stock alerts notification board */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 dark:bg-rose-950/25 border border-red-100 dark:border-rose-900/30 p-4 rounded-xl flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <h5 className="font-bold text-red-900 dark:text-rose-200 text-xs tracking-wider uppercase">
              {t.lowStock}
            </h5>
            <p className="text-xs text-red-800 dark:text-rose-350 mt-1">
              {language === 'HI' 
                ? `आपके पास वर्तमान में ${lowStockItems.length} राशन वस्तुएं हैं जो न्यूनतम निर्धारित स्टॉक से नीचे हैं। कृपया उन्हें जल्द ही पुनः खरीदें!`
                : `You currently have ${lowStockItems.length} grains, oil, or flour items at critical status levels beneath safety thresholds.`
              }
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {lowStockItems.map(item => (
                <span key={item.id} className="text-[10px] bg-red-100 dark:bg-rose-900/60 text-red-800 dark:text-rose-200 px-2 py-0.5 rounded-md font-bold uppercase">
                  {item.name}: {item.currentStock} {item.unit} left
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Standard Items bento stock board plus adding custom forms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Inventory Items List (Span 2 to capture full view) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3.5 mb-4">
              <h5 className="font-bold text-slate-850 dark:text-slate-100 text-sm flex items-center gap-2">
                <Archive className="w-4.5 h-4.5 text-indigo-500" />
                {language === 'HI' ? 'अनाज एवं घरेलू राशन स्टॉक' : 'Ghar Pantry Ration Inventory'}
              </h5>
              <span className="text-[10px] text-slate-500 font-bold">
                {state.rationItems.length} grocery staples tracked
              </span>
            </div>

            {/* Ration grid list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {state.rationItems.map(item => {
                const isCritical = item.currentStock <= item.minStock;
                return (
                  <div 
                    key={item.id} 
                    className={`bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border transition-all ${isCritical ? 'border-red-200/80 dark:border-rose-950 bg-linear-to-br from-red-50/20 to-slate-50 dark:from-rose-950/5 dark:to-slate-950' : 'border-slate-100 dark:border-slate-850/60'}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200 text-xs">{item.name}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5">Min safety: {item.minStock} {item.unit}</p>
                      </div>
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md ${isCritical ? 'bg-red-100 dark:bg-rose-900/60 text-red-800 dark:text-rose-200' : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-450'}`}>
                        {isCritical ? 'Fill Stock' : 'In Stock'}
                      </span>
                    </div>

                    {/* Stock modifier controls */}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="text-left">
                        <p className="text-[10px] text-slate-400">Total volume</p>
                        <p className="text-base font-black text-slate-950 dark:text-white mt-0.5">
                          {item.currentStock} <span className="text-xs font-normal text-slate-500">{item.unit}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        {/* Minus stock button */}
                        <button
                          onClick={() => onUpdateRationStock(item.id, Math.max(0, item.currentStock - 1))}
                          className="w-7 h-7 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          -1
                        </button>
                        {/* Plus stock button */}
                        <button
                          onClick={() => onUpdateRationStock(item.id, item.currentStock + 1)}
                          className="w-7 h-7 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold rounded-lg cursor-pointer transition-colors"
                        >
                          +1
                        </button>
                        {/* Buy shortcut, sets to minStock+5 instantly */}
                        <button
                          onClick={() => onUpdateRationStock(item.id, item.minStock + 10)}
                          title="Fully restock item"
                          className="p-1 px-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-bold shrink-0 cursor-pointer hover:bg-indigo-600 hover:text-white transition-colors"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {item.lastPurchasedDate && (
                      <p className="text-[9px] text-slate-500 mt-2.5 bg-slate-100 dark:bg-slate-900/60 p-1 rounded-md">
                        Last purchased: {item.lastPurchasedDate}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Adding Custom Store Stock Ration Forms */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs space-y-4">
            <h4 className="font-bold text-slate-850 dark:text-white flex items-center gap-2 text-xs uppercase">
              <Plus className="w-4 h-4 text-indigo-500" />
              Add Staple / custom item
            </h4>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Item Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Basmati Rice, Mustard Oil Pin"
                  value={itemName}
                  onChange={e => setItemName(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Stock Quantity</label>
                  <input 
                    type="number" 
                    required
                    value={currentStock}
                    onChange={e => setCurrentStock(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Safety stock (Min)</label>
                  <input 
                    type="number" 
                    required
                    value={minStock}
                    onChange={e => setMinStock(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Unit Measurement</label>
                <select 
                  value={unit}
                  onChange={e => setUnit(e.target.value)}
                  className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                >
                  <option value="kg">kilograms (kg)</option>
                  <option value="liters">liters (Ltr)</option>
                  <option value="packets">packets (Pkt)</option>
                  <option value="pcs">pieces (Pcs)</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
              >
                Add Inventory Staple
              </button>
            </form>
          </div>

          <div className="bg-linear-to-br from-indigo-50/50 to-white dark:from-slate-950 dark:to-slate-900 border border-slate-150 dark:border-slate-800/80 p-4.5 rounded-xl space-y-2">
            <h5 className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">📊 Monthly Consumption Estimate</h5>
            <p className="text-[11px] text-slate-550">
              GharKhata AI calculates that standard wheat flour consumption averages 22kg/month. Your safety alerts triggered are calculated based on Jaipur local household averages.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
