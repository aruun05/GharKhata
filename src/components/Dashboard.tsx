import React from 'react';
import { AppState, Language } from '../types';
import { translations } from '../utils/dummyData';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownLeft, 
  DollarSign, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';

interface DashboardProps {
  state: AppState;
  language: Language;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ state, language, onNavigate }: DashboardProps) {
  const t = translations[language];

  // Calculations
  const currentMonthExpenses = state.expenses;
  const totalExpense = currentMonthExpenses.reduce((sum, item) => sum + item.amount, 0);
  
  // Hardcoded or dynamic income
  const totalIncome = 65000; 
  const remainingBalance = totalIncome - totalExpense;

  // Pending payments from milk records
  const pendingMilkBills = state.milkRecords.reduce((sum, r) => sum + r.pendingAmount, 0);
  
  // Pending payments from vegetable records - let's set none or dynamic
  const pendingUdhaarToPay = state.udhaarEntries
    .filter(u => u.type === 'TAKEN' && !u.settled)
    .reduce((sum, item) => sum + item.amount, 0);

  const pendingPayments = pendingMilkBills + pendingUdhaarToPay;

  // Credits given & received
  const totalCreditsGiven = state.udhaarEntries
    .filter(u => u.type === 'GIVEN' && !u.settled)
    .reduce((sum, u) => sum + u.amount, 0);

  const totalCreditsReceived = state.udhaarEntries
    .filter(u => u.type === 'TAKEN' && !u.settled)
    .reduce((sum, u) => sum + u.amount, 0);

  // Group by category for Pie Chart
  const categorySummary: { [key: string]: number } = {};
  currentMonthExpenses.forEach(exp => {
    categorySummary[exp.category] = (categorySummary[exp.category] || 0) + exp.amount;
  });

  const pieData = Object.entries(categorySummary).map(([name, value]) => ({
    name: language === 'HI' ? translations['HI'][name as keyof typeof translations['HI']] || name : name,
    value
  }));

  const COLORS = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', 
    '#ec4899', '#14b8a6', '#6366f1', '#a855f7', '#06b6d4'
  ];

  // Daily trend calculations (simulating last 7 days)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const trendData = last7Days.map(dateStr => {
    const dailyTotal = state.expenses
      .filter(e => e.date === dateStr)
      .reduce((sum, e) => sum + e.amount, 0);
    
    // Formatting date
    const dObj = new Date(dateStr);
    const label = dObj.toLocaleDateString(language === 'HI' ? 'hi-IN' : 'en-US', { day: 'numeric', month: 'short' });
    
    return {
      date: label,
      amount: dailyTotal
    };
  });

  // Low Stock Items check
  const lowStockCount = state.rationItems.filter(item => item.currentStock <= item.minStock).length;

  return (
    <div id="dashboard-tab" className="space-y-6">
      {/* Brand Welcome Banner with Saffron Theme */}
      <div className="bg-slate-950 text-white p-5 rounded-2xl border-2 border-slate-900 shadow-md flex flex-col sm:flex-row items-center gap-4 relative overflow-hidden dark:bg-slate-900">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <TrendingUp className="w-40 h-40" />
        </div>
        <img 
          src="/src/assets/images/gharkhata_logo_1780295104781.png" 
          alt="GharKhata Logo" 
          className="w-16 h-16 rounded-xl object-cover border-2 border-orange-500 shadow-md flex-shrink-0"
          referrerPolicy="no-referrer"
        />
        <div className="text-center sm:text-left z-10">
          <span className="text-[9px] bg-orange-650 text-white font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            {language === 'HI' ? 'नया खाता बही' : 'New Pure Account'}
          </span>
          <h2 className="text-lg font-black text-white mt-1 leading-tight tracking-tight uppercase">
            {language === 'HI' ? 'अशोक शर्मा का घरखाता' : 'Sharma Household Ledger'}
          </h2>
          <p className="text-xs text-orange-200 mt-1">
            {language === 'HI' 
              ? 'बधाई हो! पुराना डमी डाटा हटा दिया गया है। आपका नया हिसाब-किताब शुरू करने के लिए बिल्कुल तैयार है।' 
              : 'Slates cleaned successfully! Your brand new ledger account is ready for logging.'}
          </p>
        </div>
      </div>

      {/* AI Smart Banners (Bulletins) */}
      <div className="bg-linear-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-950/40 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/40 flex items-start gap-3 shadow-xs">
        <div className="p-2 bg-blue-500/10 rounded-xl text-blue-600 dark:text-blue-400 shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div className="grow">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-200 uppercase tracking-wider">
              {language === 'HI' ? 'स्मार्ट वित्तीय सुझाव' : 'AI Smart Bulletin'}
            </h4>
            <span className="text-xs bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">
              Live Active
            </span>
          </div>
          <div className="mt-2 space-y-1 text-sm text-blue-800 dark:text-blue-300">
            <p>💡 {language === 'HI' ? 'अनाज/आटा स्टॉक तुरंत खरीदें। ' : 'Aata Stock is critical. Need to refill 10kg immediately.'}</p>
            <p>📉 {language === 'HI' ? 'सब्जी का खर्च पिछले महीने से ₹500 ज्यादा है।' : 'Spends on Milk & Vegetables has exceeded May baseline by 12%.'}</p>
          </div>
        </div>
      </div>

      {/* Main Stats Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Expense Card */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-red-500/15 group-hover:scale-110 transition-transform">
            <TrendingUp className="w-16 h-16 pointer-events-none" />
          </div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t.totalMonthlyExpense}</p>
          <p className="text-2xl mt-1.5 font-bold text-slate-950 dark:text-white">₹{totalExpense.toLocaleString()}</p>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-medium">
            <span className="bg-red-50 dark:bg-red-950/40 px-1.5 py-0.5 rounded-md">↑ 14%</span>
            <span>vs last month</span>
          </div>
        </div>

        {/* Total Income Card */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-emerald-500/15 group-hover:scale-110 transition-transform">
            <TrendingDown className="w-16 h-16 pointer-events-none" />
          </div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t.totalIncome}</p>
          <p className="text-2xl mt-1.5 font-bold text-slate-950 dark:text-white">₹{totalIncome.toLocaleString()}</p>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            <span className="bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded-md">Stable</span>
            <span>Monthly Salary</span>
          </div>
        </div>

        {/* Remaining Balance */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 text-blue-500/15 group-hover:scale-110 transition-transform">
            <DollarSign className="w-16 h-16 pointer-events-none" />
          </div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t.remainingBalance}</p>
          <p className="text-2xl mt-1.5 font-bold text-slate-950 dark:text-white">₹{remainingBalance.toLocaleString()}</p>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
            <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md">
              {((remainingBalance / totalIncome) * 100).toFixed(0)}%
            </span>
            <span>of income left</span>
          </div>
        </div>

        {/* Pending Bills */}
        <div onClick={() => onNavigate('milkRecord')} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs relative overflow-hidden group cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-all">
          <div className="absolute top-0 right-0 p-3 text-amber-500/15 group-hover:scale-110 transition-transform">
            <AlertTriangle className="w-16 h-16 pointer-events-none" />
          </div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t.pendingPayments}</p>
          <p className="text-2xl mt-1.5 font-bold text-slate-950 dark:text-white">₹{pendingPayments.toLocaleString()}</p>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-medium">
            <span className="bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded-md">Action due</span>
            <span>click to resolve</span>
          </div>
        </div>
      </div>

      {/* Credit Ledger Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Money Given (You lent money to relatives/friends) */}
        <div onClick={() => onNavigate('udhaarBook')} className="bg-linear-to-br from-emerald-50/40 to-white dark:from-emerald-950/10 dark:to-slate-900 p-5 rounded-2xl border border-emerald-100/80 dark:border-emerald-900/30 flex items-center justify-between cursor-pointer hover:shadow-xs transition-shadow">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 rounded-xl">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t.totalCreditsGiven}</p>
              <h3 className="text-xl font-bold mt-1 text-emerald-850 dark:text-emerald-400">₹{totalCreditsGiven.toLocaleString()}</h3>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </div>

        {/* Money Taken (You owe to store/others) */}
        <div onClick={() => onNavigate('udhaarBook')} className="bg-linear-to-br from-red-50/40 to-white dark:from-red-950/10 dark:to-slate-900 p-5 rounded-2xl border border-red-100/80 dark:border-red-900/30 flex items-center justify-between cursor-pointer hover:shadow-xs transition-shadow">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 rounded-xl">
              <ArrowDownLeft className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{t.totalCreditsReceived}</p>
              <h3 className="text-xl font-bold mt-1 text-red-850 dark:text-red-400">₹{totalCreditsReceived.toLocaleString()}</h3>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </div>
      </div>

      {/* Graphs Dashboard Split (Pie Chart & Area Graph) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses Pie Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 lg:col-span-1 shadow-xs flex flex-col justify-between">
          <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm tracking-wide uppercase px-1">
            {language === 'HI' ? 'मासिक श्रेणी वार विभाजन' : 'Monthly Category Distribution'}
          </h4>
          <div className="h-64 mt-4 relative">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', WebkitBorderRadius: '12px', fontSize: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff' }} 
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                No purchases logged yet.
              </div>
            )}
          </div>
          {/* Pie Legends */}
          <div className="max-h-24 overflow-y-auto mt-2 grid grid-cols-2 gap-1 px-1">
            {pieData.slice(0, 6).map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span className="truncate text-slate-600 dark:text-slate-400">{item.name}: ₹{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Spending Trend Line Chart */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800/80 lg:col-span-2 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between px-1">
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm tracking-wide uppercase">
              {language === 'HI' ? 'खर्च की प्रवृत्ति (पिछले 7 दिन)' : 'Spends Trend (Last 7 Days)'}
            </h4>
            <span className="text-xs text-indigo-500 font-semibold bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md">
              1-Week Area
            </span>
          </div>

          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: '#1e293b', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Action shortcuts / low stock triggers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Low Stock Widget */}
        <div onClick={() => onNavigate('rationRecord')} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 cursor-pointer shadow-xs hover:border-indigo-200 dark:hover:border-indigo-900/60 transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.lowStock}</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {lowStockCount} {language === 'HI' ? 'राशन स्टॉक कम है' : 'Grocery Items Warn'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* Quick Voice Shortcut */}
        <div onClick={() => onNavigate('aiAssistant')} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 cursor-pointer shadow-xs hover:border-indigo-200 dark:hover:border-indigo-900/60 transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.voiceEntry}</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {language === 'HI' ? 'बोलकर एंट्री करें' : 'AI Voice Smart Ledger'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>

        {/* Smart Calculator / Budget view */}
        <div onClick={() => onNavigate('budgets')} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 cursor-pointer shadow-xs hover:border-indigo-200 dark:hover:border-indigo-900/60 transition-all flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{t.budgetStatus}</p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                {((totalExpense / 35000) * 100).toFixed(0)}% {language === 'HI' ? 'मासिक बजट प्रयुक्त' : 'Overall Budget Used'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400" />
        </div>
      </div>
    </div>
  );
}
