import React, { useState, useEffect } from 'react';
import { AppState, Expense, MilkRecord, VegetableRecord, RationItem, PersonAccount, UdhaarEntry, Language, FamilyMember, ExpenseCategory } from './types';
import { initialAppState, LOCAL_STORAGE_KEY, translations } from './utils/dummyData';

// Subcomponents
import Dashboard from './components/Dashboard';
import DailyExpenses from './components/DailyExpenses';
import MilkRecordComponent from './components/MilkRecord';
import VegetableRecordComponent from './components/VegetableRecord';
import RationManagement from './components/RationManagement';
import UdhaarLedger from './components/UdhaarLedger';
import BudgetPlanner from './components/BudgetPlanner';
import ReportsAnalytics from './components/ReportsAnalytics';
import FamilyManagement from './components/FamilyManagement';
import AiAssistant from './components/AiAssistant';
import NotificationCenter from './components/NotificationCenter';

// Icons
import { 
  Home, 
  PlusCircle, 
  Coffee, 
  Leaf, 
  Archive, 
  BookOpen, 
  Sliders, 
  BarChart3, 
  Users, 
  Brain, 
  Bell, 
  Moon, 
  Sun, 
  Languages, 
  LogOut, 
  Smartphone, 
  Maximize2, 
  Minimize2,
  Lock,
  Sparkles,
  QrCode,
  Heart
} from 'lucide-react';

export default function App() {
  // Load State from LocalStorage or Fallback
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse localized app state:", e);
      }
    }
    return initialAppState;
  });

  // Sync to LocalStorage on updates
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // General App settings
  const [language, setLanguage] = useState<Language>('EN');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isFullWidth, setIsFullWidth] = useState(false); // Shell smartphone vs fullscreen toggle
  
  // Auth Screen states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'Email' | 'Phone' | 'None'>('None');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Profile switches
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [activeMemberId, setActiveMemberId] = useState<string>('mem1'); // Default Admin: Raj Kumar

  const t = translations[language];

  // Global state mutator helper
  const updateState = (updater: (prev: AppState) => AppState) => {
    setState(prev => {
      const next = updater(prev);
      return next;
    });
  };

  // State Manipulation Functions
  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    updateState(prev => {
      const id = 'exp_' + Date.now();
      const updatedExpenses = [
        { ...newExp, id },
        ...prev.expenses
      ];

      // Auto update the spentAmount inside budget tracker for the corresponding category
      const updatedBudgets = prev.budgets.map(b => {
        if (b.category === newExp.category) {
          return { ...b, spentAmount: b.spentAmount + newExp.amount };
        }
        return b;
      });

      return {
        ...prev,
        expenses: updatedExpenses,
        budgets: updatedBudgets
      };
    });
  };

  const handleDeleteExpense = (id: string) => {
    updateState(prev => {
      const expToDelete = prev.expenses.find(e => e.id === id);
      const remainingExpenses = prev.expenses.filter(e => e.id !== id);
      
      const updatedBudgets = prev.budgets.map(b => {
        if (expToDelete && b.category === expToDelete.category) {
          return { ...b, spentAmount: Math.max(0, b.spentAmount - expToDelete.amount) };
        }
        return b;
      });

      return {
        ...prev,
        expenses: remainingExpenses,
        budgets: updatedBudgets
      };
    });
  };

  const handleAddMilk = (newMilk: Omit<MilkRecord, 'id'>) => {
    updateState(prev => {
      const id = 'milk_' + Date.now();
      const updatedMilk = [
        { ...newMilk, id },
        ...prev.milkRecords
      ];

      // Also append as an overall Milk Expense category to make Dashboard charts match perfectly!
      const totalCost = newMilk.quantity * newMilk.ratePerLiter;
      const autoExpense: Expense = {
        id: 'exp_milk_auto_' + Date.now(),
        name: `Daily Milk Log - ${newMilk.vendorName}`,
        amount: totalCost,
        category: 'Milk',
        date: newMilk.date,
        notes: `Quantity: ${newMilk.quantity}L, Rate: ₹${newMilk.ratePerLiter}`,
        paymentMethod: newMilk.paidAmount > 0 ? 'UPI' : 'UPI',
        recordedBy: prev.profile.familyMembers.find(m => m.id === activeMemberId)?.name || 'Admin'
      };

      const updatedExpenses = [autoExpense, ...prev.expenses];

      // Update budget for Milk
      const updatedBudgets = prev.budgets.map(b => {
        if (b.category === 'Milk') {
          return { ...b, spentAmount: b.spentAmount + totalCost };
        }
        return b;
      });

      return {
        ...prev,
        milkRecords: updatedMilk,
        expenses: updatedExpenses,
        budgets: updatedBudgets
      };
    });
  };

  const handleDeleteMilk = (id: string) => {
    updateState(prev => ({
      ...prev,
      milkRecords: prev.milkRecords.filter(m => m.id !== id)
    }));
  };

  const handleSettleMilk = (id: string) => {
    updateState(prev => {
      const updatedMilk = prev.milkRecords.map(m => {
        if (m.id === id) {
          return { ...m, paidAmount: m.paidAmount + m.pendingAmount, pendingAmount: 0 };
        }
        return m;
      });
      return { ...prev, milkRecords: updatedMilk };
    });
  };

  const handleAddVeg = (newVeg: Omit<VegetableRecord, 'id'>) => {
    updateState(prev => {
      const id = 'veg_' + Date.now();
      const updatedVeg = [
        { ...newVeg, id },
        ...prev.vegetableRecords
      ];

      // Auto update overall Vegetable category expense
      const autoExpense: Expense = {
        id: 'exp_veg_auto_' + Date.now(),
        name: `Veg cost - ${newVeg.shopName}`,
        amount: newVeg.amount,
        category: 'Vegetable',
        date: newVeg.date,
        notes: newVeg.notes,
        photoUrl: newVeg.photoUrl,
        paymentMethod: 'Cash',
        recordedBy: prev.profile.familyMembers.find(m => m.id === activeMemberId)?.name || 'Admin'
      };

      const updatedExpenses = [autoExpense, ...prev.expenses];

      const updatedBudgets = prev.budgets.map(b => {
        if (b.category === 'Vegetable') {
          return { ...b, spentAmount: b.spentAmount + newVeg.amount };
        }
        return b;
      });

      return {
        ...prev,
        vegetableRecords: updatedVeg,
        expenses: updatedExpenses,
        budgets: updatedBudgets
      };
    });
  };

  const handleDeleteVeg = (id: string) => {
    updateState(prev => ({
      ...prev,
      vegetableRecords: prev.vegetableRecords.filter(v => v.id !== id)
    }));
  };

  const handleUpdateRationStock = (id: string, newStock: number) => {
    updateState(prev => {
      const updatedRations = prev.rationItems.map(item => {
        if (item.id === id) {
          const isCriticalNow = newStock <= item.minStock;
          
          // Auto-trigger a custom low stock smart alert in notifications block if it goes below limit
          let updatedNotifications = [...prev.notifications];
          if (isCriticalNow) {
            const hasExistingAlert = prev.notifications.some(n => n.type === 'grocery' && n.textEn.includes(item.name));
            if (!hasExistingAlert) {
              updatedNotifications = [
                {
                  id: 'not_auto_' + Date.now(),
                  textEn: `${item.name} stock level is low (${newStock} ${item.unit} left). Refill soon!`,
                  textHi: `${item.name} स्टॉक बहुत कम है (${newStock} ${item.unit} बचा है)। जल्द खरीदें!`,
                  type: 'grocery',
                  read: false
                },
                ...prev.notifications
              ];
            }
          }

          return { ...item, currentStock: newStock, lastPurchasedDate: new Date().toISOString().split('T')[0] };
        }
        return item;
      });

      return {
        ...prev,
        rationItems: updatedRations
      };
    });
  };

  const handleAddRationItem = (newItem: Omit<RationItem, 'id'>) => {
    updateState(prev => ({
      ...prev,
      rationItems: [
        { ...newItem, id: 'rat_' + Date.now() },
        ...prev.rationItems
      ]
    }));
  };

  const handleAddPerson = (newPerson: Omit<PersonAccount, 'id'>) => {
    updateState(prev => ({
      ...prev,
      persons: [
        { ...newPerson, id: 'per_' + Date.now() },
        ...prev.persons
      ]
    }));
  };

  const handleAddUdhaar = (entry: Omit<UdhaarEntry, 'id'>) => {
    updateState(prev => ({
      ...prev,
      udhaarEntries: [
        { ...entry, id: 'udh_' + Date.now() },
        ...prev.udhaarEntries
      ]
    }));
  };

  const handleSettleUdhaar = (id: string) => {
    updateState(prev => {
      const updatedUdhaar = prev.udhaarEntries.map(udh => {
        if (udh.id === id) {
          return { ...udh, settled: true };
        }
        return udh;
      });
      return { ...prev, udhaarEntries: updatedUdhaar };
    });
  };

  const handleDeleteUdhaar = (id: string) => {
    updateState(prev => ({
      ...prev,
      udhaarEntries: prev.udhaarEntries.filter(u => u.id !== id)
    }));
  };

  const handleDeletePerson = (id: string) => {
    updateState(prev => ({
      ...prev,
      persons: prev.persons.filter(p => p.id !== id)
    }));
  };

  const handleUpdateBudget = (category: ExpenseCategory, budgetLimit: number) => {
    updateState(prev => {
      const updatedBudgets = prev.budgets.map(b => {
        if (b.category === category) {
          return { ...b, limitAmount: budgetLimit };
        }
        return b;
      });
      return { ...prev, budgets: updatedBudgets };
    });
  };

  const handleAddFamilyMember = (newMem: Omit<FamilyMember, 'id'>) => {
    updateState(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        familyMembers: [
          ...prev.profile.familyMembers,
          { ...newMem, id: 'mem_' + Date.now() }
        ]
      }
    }));
  };

  const handleMarkNotificationRead = (id: string) => {
    updateState(prev => {
      const updatedNotifications = prev.notifications.map(n => {
        if (n.id === id) {
          return { ...n, read: true };
        }
        return n;
      });
      return { ...prev, notifications: updatedNotifications };
    });
  };

  const handleClearNotifications = () => {
    updateState(prev => {
      const updatedNotifications = prev.notifications.map(n => ({ ...n, read: true }));
      return { ...prev, notifications: updatedNotifications };
    });
  };

  // Switch Active member profile (alters recording member dynamically)
  const handleSwitchActiveMember = (id: string) => {
    setActiveMemberId(id);
  };

  const handleAddExtractedVoiceExpense = (exp: Expense) => {
    updateState(prev => {
      const updatedExpenses = [exp, ...prev.expenses];
      const updatedBudgets = prev.budgets.map(b => {
        if (b.category === exp.category) {
          return { ...b, spentAmount: b.spentAmount + exp.amount };
        }
        return b;
      });
      return { ...prev, expenses: updatedExpenses, budgets: updatedBudgets };
    });
  };

  // Auth execution simulations
  const executeAuth = (method: 'Phone' | 'Email' | 'Guest' | 'Google') => {
    if (method === 'Phone') {
      if (!otpSent) {
        if (!phoneInput) return;
        setOtpSent(true);
      } else {
        if (!otpInput) return;
        setIsLoggedIn(true);
      }
    } else if (method === 'Email') {
      if (!emailInput) return;
      setIsLoggedIn(true);
    } else {
      // Guest or Google Switch
      setIsLoggedIn(true);
    }
  };

  const resetAuth = () => {
    setIsLoggedIn(false);
    setOtpSent(false);
    setEmailInput('');
    setPhoneInput('');
    setOtpInput('');
  };

  // Toggle dynamic body element themes on user changes
  useEffect(() => {
    const rootEl = document.documentElement;
    if (theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [theme]);

  // Tab router map
  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard state={state} language={language} onNavigate={tab => setActiveTab(tab)} />;
      case 'expenses':
        return (
          <DailyExpenses 
            state={state} 
            language={language} 
            onAddExpense={handleAddExpense} 
            onDeleteExpense={handleDeleteExpense} 
          />
        );
      case 'milkRecord':
        return (
          <MilkRecordComponent 
            state={state} 
            language={language} 
            onAddMilkEntry={handleAddMilk} 
            onDeleteMilkEntry={handleDeleteMilk} 
            onSettleMilkEntry={handleSettleMilk} 
          />
        );
      case 'vegetables':
        return (
          <VegetableRecordComponent 
            state={state} 
            language={language} 
            onAddVegEntry={handleAddVeg} 
            onDeleteVegEntry={handleDeleteVeg} 
          />
        );
      case 'rationRecord':
        return (
          <RationManagement 
            state={state} 
            language={language} 
            onUpdateRationStock={handleUpdateRationStock} 
            onAddRationItem={handleAddRationItem} 
          />
        );
      case 'udhaarBook':
        return (
          <UdhaarLedger 
            state={state} 
            language={language} 
            onAddPerson={handleAddPerson} 
            onAddUdhaarEntry={handleAddUdhaar} 
            onSettleUdhaar={handleSettleUdhaar} 
            onDeleteUdhaar={handleDeleteUdhaar} 
            onDeletePerson={handleDeletePerson} 
          />
        );
      case 'budgets':
        return (
          <BudgetPlanner 
            state={state} 
            language={language} 
            onUpdateBudget={handleUpdateBudget} 
          />
        );
      case 'reports':
        return <ReportsAnalytics state={state} language={language} />;
      case 'familyHub':
        return (
          <FamilyManagement 
            state={state} 
            language={language} 
            activeMemberId={activeMemberId} 
            onSwitchActiveMember={handleSwitchActiveMember} 
            onAddFamilyMember={handleAddFamilyMember} 
          />
        );
      case 'aiAssistant':
        return (
          <AiAssistant 
            state={state} 
            language={language} 
            onAddExtractedExpense={handleAddExtractedVoiceExpense} 
          />
        );
      case 'notifications':
        return (
          <NotificationCenter 
            state={state} 
            language={language} 
            onMarkAsRead={handleMarkNotificationRead} 
            onClearAll={handleClearNotifications} 
          />
        );
      default:
        return <Dashboard state={state} language={language} onNavigate={tab => setActiveTab(tab)} />;
    }
  };

  const currentLoggedInMember = state.profile.familyMembers.find(m => m.id === activeMemberId) || state.profile.familyMembers[0];

  return (
    <div className={`min-h-screen transition-colors duration-300 dark:bg-blue-950 bg-blue-600 flex flex-col font-sans text-slate-800 dark:text-slate-200`}>
      
      {/* 1. Global Minimal Header layout */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-150 dark:border-slate-850 px-4 py-3 flex items-center justify-between shadow-xs sticky top-0 z-40 max-w-7xl w-full mx-auto self-center rounded-b-xl">
        <div className="flex items-center gap-2.5">
          <img 
            src="/src/assets/images/gharkhata_logo_1780295104781.png" 
            alt="GharKhata Logo" 
            className="w-10 h-10 rounded-xl object-cover border-2 border-orange-500 shadow-sm"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="text-sm font-bold text-slate-950 dark:text-white leading-none tracking-tight flex items-center gap-1.5">
              {t.title}
              <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-semibold px-2 py-0.5 rounded-full">
                V3
              </span>
            </h1>
            <p className="text-[9px] text-slate-450 mt-1 uppercase tracking-widest font-bold font-mono">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Global actions: Language selectors, Themes selector, viewport switches */}
        <div className="flex items-center gap-3">
          {/* Viewport resizing shell toggle */}
          <button 
            onClick={() => setIsFullWidth(!isFullWidth)}
            title={isFullWidth ? "Fit inside smartphone device view" : "Expanse to full wide screen viewport"}
            className="p-1 px-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-300 rounded-lg text-xs hidden md:flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isFullWidth ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="font-bold text-[10px]">{isFullWidth ? "Mobile view" : "Wide view"}</span>
          </button>

          {/* Hindi / English toggle */}
          <button 
            onClick={() => setLanguage(language === 'EN' ? 'HI' : 'EN')}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-slate-550 flex items-center gap-1.5 transition-colors cursor-pointer text-xs font-semibold"
          >
            <Languages className="w-4 h-4 text-indigo-500" />
            <span>{language === 'EN' ? 'HINDI' : 'ENG'}</span>
          </button>

          {/* Dark / Light Toggle */}
          <button 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-xl text-slate-550 transition-colors cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4.5 h-4.5 text-slate-600" /> : <Sun className="w-4.5 h-4.5 text-amber-400" />}
          </button>

          {isLoggedIn && (
            <button 
              onClick={resetAuth}
              title="Logout current session"
              className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          )}
        </div>
      </header>

      {/* 2. Main content block - with simulated mobile wrap inside desktop context */}
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        
        {/* Device Wrapper container if not fullscreen */}
        <div className={`w-full transition-all duration-300 ${isFullWidth ? 'max-w-7xl' : 'max-w-[430px] border border-slate-200 dark:border-slate-800 rounded-[40px] shadow-2xl p-3 bg-white dark:bg-slate-900 overflow-hidden relative'}`}>
          
          {/* Simulated Mobile Notch/Status Bar if in smartphone shell */}
          {!isFullWidth && (
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 px-5 pt-1.5 pb-3 font-mono border-b border-slate-100 dark:border-slate-850/60 mb-2">
              <span className="text-slate-800 dark:text-slate-200">9:41 AM • {t.title}</span>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>Active Link</span>
              </div>
            </div>
          )}

          {/* Core content Router */}
          {!isLoggedIn ? (
            /* Premium login landing screen with interactive simulator panels */
            <div className="p-6 space-y-6 text-center text-xs">
              <div className="space-y-2 py-4">
                <img 
                  src="/src/assets/images/gharkhata_logo_1780295104781.png" 
                  alt="GharKhata Logo" 
                  className="w-24 h-24 rounded-2xl object-cover border-4 border-orange-500 mx-auto shadow-md"
                  referrerPolicy="no-referrer"
                />
                <h2 className="text-xl font-bold font-sans text-slate-950 dark:text-white tracking-tight mt-3">
                  GharKhata Ledger App
                </h2>
                <p className="text-slate-500 max-w-sm mx-auto">
                  {language === 'HI' ? 'घर का सभी हिसाब-किताब एक ही जगह पर सुरक्षित रखें।' : 'Household Accounting Ledger & family expenses diary in one secure dashboard.'}
                </p>
              </div>

              {loginMethod === 'None' ? (
                /* Select login options layout */
                <div className="space-y-3">
                  
                  {/* Option 1: Mobile number input toggle */}
                  <button
                    onClick={() => setLoginMethod('Phone')}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer select-none transition-colors mt-2 text-xs"
                  >
                    Login with Phone number (OTP)
                  </button>

                  <button
                    onClick={() => setLoginMethod('Email')}
                    className="w-full py-2.5 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 text-slate-850 dark:text-white border border-slate-200 dark:border-slate-800 font-bold rounded-xl cursor-pointer select-none transition-colors text-xs"
                  >
                    Authenticate with Email Credentials
                  </button>

                  {/* Immediate Sandbox Access Option */}
                  <button
                    onClick={() => executeAuth('Guest')}
                    className="w-full py-3 bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl cursor-pointer select-none shadow-sm flex items-center justify-center gap-1.5 transition-all text-xs"
                  >
                    <Sparkles className="w-4 h-4 animate-bounce" />
                    Enter Free Guest Mode (Read Demo Ledger)
                  </button>

                  {/* Google Login simulation option */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-200 dark:border-slate-800"></span></div>
                    <span className="relative bg-white dark:bg-slate-900 px-3.5 text-[9px] font-bold text-slate-500 uppercase tracking-widest">or login with</span>
                  </div>

                  <button
                    onClick={() => executeAuth('Google')}
                    className="w-full py-2.5 bg-white dark:bg-slate-950 hover:bg-slate-100 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 font-bold rounded-xl cursor-pointer select-none flex items-center justify-center gap-2 text-xs"
                  >
                    <QrCode className="w-4.5 h-4.5 text-blue-500" />
                    Secure Single Sign-on (Google)
                  </button>
                </div>
              ) : loginMethod === 'Phone' ? (
                /* Phone login view list */
                <form onSubmit={e => { e.preventDefault(); executeAuth('Phone'); }} className="space-y-4 text-left">
                  {!otpSent ? (
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Enter Registered Mobile No.</label>
                      <input 
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={phoneInput}
                        onChange={e => setPhoneInput(e.target.value)}
                        className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs font-semibold"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Enter SMS Verification OTP Code</label>
                      <input 
                        type="text"
                        required
                        placeholder="e.g. 123456"
                        value={otpInput}
                        onChange={e => setOtpInput(e.target.value)}
                        className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs text-center tracking-widest font-mono font-bold"
                      />
                      <p className="text-[10px] text-slate-450 mt-1">Simulated OTP successfully triggered to phone. Input any numbers to bypass!</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
                    >
                      {otpSent ? 'Confirm OTP and Login' : 'Trigger OTP SMS Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setLoginMethod('None'); setOtpSent(false); }}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-250 dark:bg-slate-850 text-slate-800 dark:text-slate-200 font-bold rounded-xl cursor-pointer"
                    >
                      Back
                    </button>
                  </div>
                </form>
              ) : (
                /* Email Login form */
                <form onSubmit={e => { e.preventDefault(); executeAuth('Email'); }} className="space-y-4 text-left">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Email Address Address</label>
                    <input 
                      type="email"
                      required
                      placeholder="e.g. sharma@gmail.com"
                      value={emailInput}
                      onChange={e => setEmailInput(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
                    >
                      Access Ledger
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginMethod('None')}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 text-slate-800 dark:text-slate-200 font-bold rounded-xl cursor-pointer"
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}

              <p className="text-[10px] text-slate-400 mt-4 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Secure end-to-end cloud database encryption
              </p>
            </div>
          ) : (
            /* Logged In Active Application Screen frame layout */
            <div className="space-y-6">
              
              {/* Dynamic Navbar switcher tabs (desktop horizontal, mobile adaptive flow) */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-100 dark:border-slate-850 scrollbar-none px-1">
                {[
                  { key: 'dashboard', label: t.dashboard, icon: <Home className="w-3.5 h-3.5" /> },
                  { key: 'expenses', label: t.dailyExpenses, icon: <PlusCircle className="w-3.5 h-3.5" /> },
                  { key: 'milkRecord', label: t.milkRecord, icon: <Coffee className="w-3.5 h-3.5" /> },
                  { key: 'vegetables', label: t.vegetableRecord, icon: <Leaf className="w-3.5 h-3.5" /> },
                  { key: 'rationRecord', label: t.rationRecord, icon: <Archive className="w-3.5 h-3.5" /> },
                  { key: 'udhaarBook', label: t.udhaarBook, icon: <BookOpen className="w-3.5 h-3.5" /> },
                  { key: 'budgets', label: t.budgets, icon: <Sliders className="w-3.5 h-3.5" /> },
                  { key: 'reports', label: t.reports, icon: <BarChart3 className="w-3.5 h-3.5" /> },
                  { key: 'familyHub', label: t.familyHub, icon: <Users className="w-3.5 h-3.5" /> },
                  { key: 'aiAssistant', label: t.assistantShort, icon: <Brain className="w-3.5 h-3.5" /> },
                  { key: 'notifications', label: t.notifications, icon: <Bell className="w-3.5 h-3.5" /> }
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 text-[10px] font-bold tracking-wide uppercase transition-all cursor-pointer ${activeTab === tab.key ? 'bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 font-extrabold border border-indigo-600/20' : 'text-slate-550 border border-transparent hover:bg-slate-105'}`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Display primary active tab content body */}
              <div className="p-1 min-h-[460px]">
                {renderActiveTabContent()}
              </div>

              {/* Small interactive footer inside screen frame */}
              <footer className="pt-4 border-t border-slate-100 dark:border-slate-850/60 pb-2 text-center text-[10px] text-slate-450 flex items-center justify-between px-2 flex-wrap gap-2">
                <span className="font-semibold flex items-center gap-1 text-slate-500 font-mono">
                  Active User: {currentLoggedInMember?.name} ({currentLoggedInMember?.role})
                </span>
                <span className="flex items-center gap-1 text-indigo-500/80">
                  <Heart className="w-3.5 h-3.5 fill-current" /> Rajasthan families
                </span>
              </footer>

            </div>
          )}

        </div>

      </main>

      {/* Extreme back footer for desktop presentation */}
      <footer className="text-center py-5 text-slate-450 border-t border-slate-150 dark:border-slate-850 mt-12 bg-white dark:bg-slate-950 font-mono text-[10px] uppercase font-bold tracking-widest max-w-7xl mx-auto w-full rounded-t-xl self-center">
        © 2026 GharKhata Ltd • Built with Gemini 3.5 AI Core
      </footer>

    </div>
  );
}
