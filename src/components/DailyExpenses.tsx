import React, { useState } from 'react';
import { AppState, Expense, ExpenseCategory, PaymentMethod, Language } from '../types';
import { translations } from '../utils/dummyData';
import { Plus, Search, Calendar, Filter, Image, Trash2, Camera, Sparkles } from 'lucide-react';

interface DailyExpensesProps {
  state: AppState;
  language: Language;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

export default function DailyExpenses({ state, language, onAddExpense, onDeleteExpense }: DailyExpensesProps) {
  const t = translations[language];

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'All'>('All');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | 'All'>('All');
  const [dateRange, setDateRange] = useState<'All' | 'Today' | 'Week' | 'Month'>('Month');

  // Input States
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Grocery');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [recordedBy, setRecordedBy] = useState(state.profile.familyMembers[0]?.name || 'Admin');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);

  // Filter implementation
  const filteredExpenses = state.expenses.filter(exp => {
    // 1. Search Query Match
    const matchesSearch = exp.name.toLowerCase().includes(search.toLowerCase()) || 
                          exp.notes.toLowerCase().includes(search.toLowerCase());

    // 2. Category Match
    const matchesCategory = selectedCategory === 'All' || exp.category === selectedCategory;

    // 3. Method Match
    const matchesMethod = selectedMethod === 'All' || exp.paymentMethod === selectedMethod;

    // 4. Date Filter Match
    let matchesDate = true;
    const expDateObj = new Date(exp.date);
    const today = new Date();
    today.setHours(0,0,0,0);

    if (dateRange === 'Today') {
      const expDateStr = exp.date;
      const todayStr = new Date().toISOString().split('T')[0];
      matchesDate = expDateStr === todayStr;
    } else if (dateRange === 'Week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      matchesDate = expDateObj >= oneWeekAgo;
    } else if (dateRange === 'Month') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
      matchesDate = expDateObj >= oneMonthAgo;
    }

    return matchesSearch && matchesCategory && matchesMethod && matchesDate;
  });

  // Handle addition
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount || isNaN(Number(amount))) return;

    onAddExpense({
      name,
      amount: parseFloat(amount),
      category,
      date,
      notes,
      paymentMethod,
      recordedBy,
      photoUrl: uploadedPhoto || undefined
    });

    // Reset Form
    setName('');
    setAmount('');
    setNotes('');
    setUploadedPhoto(null);
  };

  // Simulated drag-and-drop / select receipt OCR
  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingReceipt(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = reader.result as string;
      setUploadedPhoto(base64Data);

      try {
        console.log("Passing base64 to server scanning...");
        const response = await fetch('/api/bill-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64Data.split(',')[1],
            mimeType: file.type
          })
        });

        const data = await response.json();
        if (data.success && data.extracted) {
          const info = data.extracted;
          setName(info.shopName || "Scanned Store");
          setAmount(info.amount?.toString() || "");
          if (info.suggestedCategory) {
            setCategory(info.suggestedCategory as ExpenseCategory);
          }
          if (info.date) {
            setDate(info.date);
          }
          setNotes(`Items extracted: ${info.items?.join(', ') || 'Receipt item details'}. Scanned via GharKhata AI.`);
        }
      } catch (err) {
        console.error("Receipt Scanning failure:", err);
      } finally {
        setUploadingReceipt(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const categories: ExpenseCategory[] = [
    'Milk', 'Vegetable', 'Grocery', 'Electricity', 'Water', 
    'Gas', 'Internet', 'School Fees', 'Medicine', 'Fuel', 'Rent', 'Salary', 'Custom'
  ];

  const paymentMethods: PaymentMethod[] = ['Cash', 'UPI', 'Bank Transfer', 'Credit Card', 'Debit Card'];

  return (
    <div id="expenses-tab" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Add Expense Panel Form */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs h-fit space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-slate-800 dark:text-slate-150 flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-500" />
            {t.addExpense}
          </h4>
          <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold px-2 py-0.5 rounded-full uppercase">
            {language === 'HI' ? 'नया' : 'Entry Form'}
          </span>
        </div>

        {/* Bill Scanner Component (drag & drop simulated, real click) */}
        <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-800 transition-colors group">
          <input 
            type="file" 
            accept="image/*" 
            id="receipt-file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            onChange={handleReceiptFileChange}
          />
          <div className="space-y-1">
            <div className="flex justify-center text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 transition-colors">
              <Camera className="w-8 h-8" />
            </div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {uploadingReceipt ? 'AI Reading your Receipt...' : t.ocrReceiptScanner}
            </p>
            <p className="text-[10px] text-slate-500 max-w-xs mx-auto">
              {t.scanHint}
            </p>
          </div>
          {uploadedPhoto && (
            <div className="mt-2 text-xs font-medium text-emerald-600 flex items-center justify-center gap-1 bg-emerald-50 dark:bg-emerald-950/30 p-1.5 rounded-md">
              <Sparkles className="w-3.5 h-3.5" /> Receipt Attached & Parsed
            </div>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Amount field with giant font size */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t.amount}</label>
            <div className="relative mt-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">₹</span>
              <input 
                type="number" 
                required
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full text-xl font-bold pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t.expenseName}</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Weekly veggies, Broadband internet"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t.category}</label>
              <select 
                value={category}
                onChange={e => setCategory(e.target.value as ExpenseCategory)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t.paymentMethod}</label>
              <select 
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              >
                {paymentMethods.map(pm => (
                  <option key={pm} value={pm}>{pm}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t.date}</label>
              <input 
                type="date" 
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t.familyHub}</label>
              <select 
                value={recordedBy}
                onChange={e => setRecordedBy(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              >
                {state.profile.familyMembers.map(mem => (
                  <option key={mem.id} value={mem.name}>{mem.name} ({mem.role})</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t.notes}</label>
            <textarea 
              rows={2}
              placeholder="Store name, items bought or details"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 resize-none"
            />
          </div>

          <button 
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs cursor-pointer select-none transition-colors"
          >
            {t.save}
          </button>
        </form>
      </div>

      {/* 2. Expense Ledger / History List Grid (Two Cols on layout) */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Search & Period Select Filters Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-2xl shadow-xs space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative grow">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder={language === 'HI' ? 'खर्च, दुकान या नोट खोजें...' : 'Search exp title, store or notes...'}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
              />
            </div>
            
            {/* Quick Period filters */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
              {(['Month', 'Week', 'Today', 'All'] as const).map(p => (
                <button
                  key={p}
                  onClick={() => setDateRange(p)}
                  className={`px-3 py-1 text-[10px] font-semibold rounded-lg cursor-pointer ${dateRange === p ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-xs' : 'text-slate-550'}`}
                >
                  {p === 'Month' ? (language === 'HI' ? 'महीना' : 'Month') : 
                   p === 'Week' ? (language === 'HI' ? 'हफ़्ता' : 'Week') : 
                   p === 'Today' ? (language === 'HI' ? 'आज' : 'Today') : (language === 'HI' ? 'सभी' : 'All')}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Dropdown filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 px-2.5 py-1 rounded-lg text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value as any)}
                className="bg-transparent text-slate-700 dark:text-slate-300 font-semibold focus:outline-hidden text-[11px]"
              >
                <option value="All">{language === 'HI' ? 'सभी श्रेणी' : 'All Categories'}</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Payment Method filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 px-2.5 py-1 rounded-lg text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedMethod}
                onChange={e => setSelectedMethod(e.target.value as any)}
                className="bg-transparent text-slate-700 dark:text-slate-300 font-semibold focus:outline-hidden text-[11px]"
              >
                <option value="All">{language === 'HI' ? 'सभी पेमेंट मोड' : 'All Payment Modes'}</option>
                {paymentMethods.map(pm => (
                  <option key={pm} value={pm}>{pm}</option>
                ))}
              </select>
            </div>

            {/* Show counts badge */}
            <span className="ml-auto text-[10px] text-slate-500 font-bold bg-slate-100 dark:bg-slate-800/60 px-2.5 py-1 rounded-md">
              {filteredExpenses.length} entries shown
            </span>
          </div>
        </div>

        {/* Expenses List */}
        <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
          {filteredExpenses.length > 0 ? (
            filteredExpenses.map(exp => (
              <div 
                key={exp.id} 
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl shadow-xs hover:border-slate-200 dark:hover:border-slate-850/80 transition-all flex items-center justify-between"
              >
                <div className="flex items-start gap-3 grow min-w-0">
                  {/* Category mini icon representation or character badge */}
                  <div className="w-10 h-10 aspect-square rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0 uppercase">
                    {exp.category?.slice(0, 2)}
                  </div>
                  <div className="min-w-0 grow">
                    <div className="flex items-center gap-1.5">
                      <h5 className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate">{exp.name}</h5>
                      <span className="bg-slate-100 dark:bg-slate-850 text-slate-600 dark:text-slate-400 text-[9px] px-1.5 py-0.5 rounded-full uppercase shrink-0 font-bold">
                        {language === 'HI' ? translations['HI'][exp.category as keyof typeof translations['HI']] || exp.category : exp.category}
                      </span>
                    </div>
                    {exp.notes && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">{exp.notes}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-450">
                      <span className="font-semibold text-indigo-500/80">{exp.paymentMethod}</span>
                      <span>•</span>
                      <span>{exp.date}</span>
                      <span>•</span>
                      <span className="italic">{exp.recordedBy}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 pl-3">
                  <span className="text-sm font-bold text-slate-950 dark:text-white">₹{exp.amount}</span>
                  <button 
                    onClick={() => onDeleteExpense(exp.id)}
                    className="p-1.5 bg-red-100/10 hover:bg-red-500/10 text-red-500 rounded-lg cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-8 rounded-xl text-center text-slate-400 text-xs">
              No transactions found matching criteria. Update search or add a new entry to get started!
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
