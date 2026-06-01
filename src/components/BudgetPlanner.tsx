import React, { useState } from 'react';
import { AppState, ExpenseCategory, Budget, Language } from '../types';
import { translations } from '../utils/dummyData';
import { ShieldCheck, ShieldAlert, Sparkles, Plus, Info } from 'lucide-react';

interface BudgetPlannerProps {
  state: AppState;
  language: Language;
  onUpdateBudget: (category: ExpenseCategory, amount: number) => void;
}

export default function BudgetPlanner({ state, language, onUpdateBudget }: BudgetPlannerProps) {
  const t = translations[language];

  // Forms
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('Grocery');
  const [amount, setAmount] = useState('');

  // Calculations
  const income = 65000;
  const actualSpends = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  const totalBudgetsLimit = state.budgets.reduce((sum, b) => sum + b.limitAmount, 0);

  const potentialSavings = income - totalBudgetsLimit;
  const actualSavings = income - actualSpends;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    onUpdateBudget(selectedCategory, parseFloat(amount));
    setAmount('');
  };

  const categories: ExpenseCategory[] = [
    'Milk', 'Vegetable', 'Grocery', 'Electricity', 'Water', 
    'Gas', 'Internet', 'School Fees', 'Medicine', 'Fuel', 'Rent', 'Custom'
  ];

  return (
    <div id="budgets-tab" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Left Form & Savings summary */}
      <div className="space-y-4">
        
        {/* Setup Budget form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs space-y-4">
          <h4 className="font-bold text-slate-850 dark:text-white uppercase text-xs tracking-wider flex items-center gap-2">
            <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
            Set Category Budget Limit
          </h4>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Choose Category</label>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value as ExpenseCategory)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl text-slate-900 dark:text-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Monthly Cap Limit Amount</label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">₹</span>
                <input 
                  type="number"
                  required
                  placeholder="e.g. 5000"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl text-slate-900 dark:text-white font-bold"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl cursor-pointer"
            >
              Update Budget Cap
            </button>
          </form>
        </div>

        {/* Savings calculations board */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl space-y-4">
          <h5 className="font-bold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-wider">
            Savings Analysis Indicator
          </h5>

          <div className="space-y-3.5 text-xs">
            {/* Total family income reference */}
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850/50">
              <span className="text-slate-500 font-medium">Estimated Monthly Income</span>
              <span className="font-bold text-slate-900 dark:text-white">₹{income.toLocaleString()}</span>
            </div>

            {/* Target savings based on budget limits set */}
            <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850/50">
              <span className="text-slate-500 font-medium">Target Savings Plan</span>
              <div className="text-right">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">₹{potentialSavings.toLocaleString()}</span>
                <p className="text-[9px] text-slate-450 mt-0.5">Based on budget capping</p>
              </div>
            </div>

            {/* Real-time actual savings based on what we actually spent */}
            <div className={`p-3 rounded-lg border ${actualSavings > 15000 ? 'bg-emerald-50/30 border-emerald-100 dark:border-emerald-900/30' : 'bg-amber-50/30 border-amber-100'}`}>
              <div className="flex justify-between items-center">
                <span className="text-slate-700 dark:text-slate-300 font-semibold text-xs">Actual Month Savings</span>
                <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">₹{actualSavings.toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-slate-450 mt-1">
                {actualSavings > 12000 
                  ? "✓ Great job! You are on track to exceed your savings objective for June."
                  : "⚠ Savings are tight. Inspect category overspends on the right and adjust cap rates!"
                }
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* 2. Capped category progression bars (Span 2) */}
      <div className="lg:col-span-2">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b pb-3 text-slate-400">
            <h5 className="font-bold text-slate-850 dark:text-slate-200 text-xs tracking-wider uppercase">
              Category Limits & Spends Progression (Warnings Setup)
            </h5>
            <span className="text-[10px] text-slate-500 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
              Target Limits Capped: ₹{totalBudgetsLimit.toLocaleString()}
            </span>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {state.budgets.map(b => {
              if (b.category === 'Total') return null;

              // Filter dynamic actual spent on category
              const actualSpentOnCat = state.expenses
                .filter(exp => exp.category === b.category)
                .reduce((sum, item) => sum + item.amount, 0);

              const percent = Math.min((actualSpentOnCat / b.limitAmount) * 100, 100);
              const isOver = actualSpentOnCat > b.limitAmount;

              return (
                <div key={b.category} className="space-y-1.5 p-3 rounded-xl border border-slate-50 dark:border-slate-855/60 bg-slate-50/50 dark:bg-slate-950/30">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {language === 'HI' ? translations['HI'][b.category as keyof typeof translations['HI']] || b.category : b.category}
                      </span>
                      <span className="text-[9px] text-slate-500 font-semibold bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded">
                        Cap: ₹{b.limitAmount}
                      </span>
                    </div>

                    <div className="text-right flex items-center gap-1.5">
                      <span className={`font-bold ${isOver ? 'text-rose-500' : 'text-slate-950 dark:text-white'}`}>
                        ₹{actualSpentOnCat} spent
                      </span>
                      {isOver ? (
                        <ShieldAlert className="w-4.5 h-4.5 text-rose-500" title="Over Budget Limit!" />
                      ) : percent > 80 ? (
                        <Info className="w-4 h-4 text-amber-500" title="Getting close to cap limit!" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-emerald-500" title="Budget under control" />
                      )}
                    </div>
                  </div>

                  {/* Progress Limit bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-red-500' : percent > 80 ? 'bg-amber-500' : 'bg-indigo-600'}`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </div>
  );
}
