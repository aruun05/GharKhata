import React, { useState } from 'react';
import { AppState, PersonAccount, UdhaarEntry, Language } from '../types';
import { translations } from '../utils/dummyData';
import { Plus, BookOpen, UserPlus, ArrowUpRight, ArrowDownLeft, Share2, Smartphone, Check, HelpCircle, User, Trash2 } from 'lucide-react';

interface UdhaarLedgerProps {
  state: AppState;
  language: Language;
  onAddPerson: (person: Omit<PersonAccount, 'id'>) => void;
  onAddUdhaarEntry: (entry: Omit<UdhaarEntry, 'id'>) => void;
  onSettleUdhaar: (id: string) => void;
  onDeleteUdhaar: (id: string) => void;
  onDeletePerson: (id: string) => void;
}

export default function UdhaarLedger({ state, language, onAddPerson, onAddUdhaarEntry, onSettleUdhaar, onDeleteUdhaar, onDeletePerson }: UdhaarLedgerProps) {
  const t = translations[language];

  // Forms
  const [personName, setPersonName] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');

  const [selectedPersonId, setSelectedPersonId] = useState(state.persons[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'GIVEN' | 'TAKEN'>('GIVEN');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Active Person selection context
  const activePerson = state.persons.find(p => p.id === selectedPersonId);

  // Tab switch between Logs & Register Contact
  const [activeSubTab, setActiveSubTab] = useState<'log' | 'register'>('log');

  // Compute balance for each individual person
  const getPersonBalance = (personId: string) => {
    const entries = state.udhaarEntries.filter(u => u.personId === personId && !u.settled);
    let given = 0;
    let taken = 0;
    entries.forEach(e => {
      if (e.type === 'GIVEN') given += e.amount;
      if (e.type === 'TAKEN') taken += e.amount;
    });
    return given - taken; // Positive means they owe us (Given > Taken), Negative means we owe them (Taken > Given)
  };

  const handleRegisterPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName) return;

    onAddPerson({ personName, mobile, address } as any);
    
    setPersonName('');
    setMobile('');
    setAddress('');
    setActiveSubTab('log');
  };

  const handleLogUdhaar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPersonId || !amount || isNaN(Number(amount))) return;

    const personNameStr = state.persons.find(p => p.id === selectedPersonId)?.name || 'Unknown Contact';

    onAddUdhaarEntry({
      personId: selectedPersonId,
      personName: personNameStr,
      amount: parseFloat(amount),
      type,
      date,
      notes,
      dueDate: dueDate || undefined,
      settled: false
    });

    setAmount('');
    setNotes('');
    setDueDate('');
  };

  // WhatsApp reminder generator
  const triggerWhatsAppReminder = (item: UdhaarEntry) => {
    const person = state.persons.find(p => p.id === item.personId);
    const text = language === 'HI'
      ? `नमस्ते ${item.personName}. घरखाता द्वारा एक विनम्र अनुस्मारक: ₹${item.amount.toLocaleString()} का भुगतान ${item.dueDate || 'जल्द ही'} देय है। विवरण: "${item.notes}". धन्यवाद!`
      : `Hello ${item.personName}, a gentle reminder from GharKhata regarding an outstanding balance of ₹${item.amount.toLocaleString()} due on ${item.dueDate || 'earliest convenience'}. Remarks: "${item.notes}". Thanks!`;
    
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}${person?.mobile ? `&phone=${person.mobile}` : ''}`;
    window.open(url, '_blank');
  };

  // Cumulative Credit statistics
  const overallDebit = state.udhaarEntries.filter(u => u.type === 'TAKEN' && !u.settled).reduce((sum, u) => sum + u.amount, 0);
  const overallCredit = state.udhaarEntries.filter(u => u.type === 'GIVEN' && !u.settled).reduce((sum, u) => sum + u.amount, 0);

  return (
    <div id="udhaar-tab" className="space-y-6">
      
      {/* Overall stats badges */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-emerald-50 dark:bg-emerald-950/20 px-4 py-3 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
          <p className="text-[10px] text-emerald-800 dark:text-emerald-400 font-bold uppercase tracking-wider">
            {language === 'HI' ? 'कुल लेना (पैसे दिए)' : 'To Recover (Lent Given)'}
          </p>
          <h3 className="text-xl font-bold mt-1 text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5" />
            ₹{overallCredit.toLocaleString()}
          </h3>
        </div>

        <div className="bg-red-50 dark:bg-rose-950/20 px-4 py-3 rounded-xl border border-red-100 dark:border-rose-900/30">
          <p className="text-[10px] text-red-800 dark:text-rose-455 font-bold uppercase tracking-wider">
            {language === 'HI' ? 'कुल देना (पैसे लिए)' : 'To Repay (Borrowed Taken)'}
          </p>
          <h3 className="text-xl font-bold mt-1 text-red-700 dark:text-rose-400 flex items-center gap-2">
            <ArrowDownLeft className="w-5 h-5" />
            ₹{overallDebit.toLocaleString()}
          </h3>
        </div>

        <div className="col-span-2 md:col-span-1 bg-white dark:bg-slate-900 px-4 py-3 rounded-xl border border-slate-100 dark:border-slate-800/85">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Net Outstanding</p>
          <h3 className="text-xl font-bold mt-1 text-slate-950 dark:text-white">
            ₹{(overallCredit - overallDebit).toLocaleString()}
          </h3>
        </div>
      </div>

      {/* Main interaction layout: Directory list + Log/Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Contacts accounts list (left column) */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b pb-2 text-slate-400">
              <h5 className="font-bold text-slate-850 dark:text-slate-200 text-xs tracking-wider uppercase">
                {language === 'HI' ? 'संपर्क की सूची बही' : 'Ledger Account Contacts'}
              </h5>
              <button 
                onClick={() => setActiveSubTab('register')}
                className="text-[10px] bg-indigo-50 hover:bg-indigo-600 hover:text-white dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md font-bold transition-colors cursor-pointer"
              >
                + Register
              </button>
            </div>

            {/* Quick Contact listings */}
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {state.persons.length > 0 ? (
                state.persons.map(p => {
                  const balance = getPersonBalance(p.id);
                  const isOwesUs = balance > 0;
                  const isWeOweThem = balance < 0;
                  return (
                    <div 
                      key={p.id}
                      onClick={() => {
                        setSelectedPersonId(p.id);
                        setActiveSubTab('log');
                      }}
                      className={`p-3 rounded-lg border text-xs cursor-pointer transition-all flex justify-between items-center ${selectedPersonId === p.id ? 'border-indigo-400 bg-indigo-50/20 dark:bg-slate-950' : 'border-slate-100 dark:border-slate-850/60 bg-slate-50/40 dark:bg-slate-950/20 hover:border-slate-200'}`}
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 dark:text-slate-100 truncate">{p.name}</p>
                        {p.mobile && <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1"><Smartphone className="w-3 h-3" /> {p.mobile}</p>}
                      </div>
                      <div className="text-right shrink-0 pl-3">
                        {isOwesUs ? (
                          <p className="text-emerald-600 font-bold">₹{balance} owes us</p>
                        ) : isWeOweThem ? (
                          <p className="text-rose-500 font-bold">₹{Math.abs(balance)} we owe</p>
                        ) : (
                          <p className="text-slate-450">Settled</p>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center text-slate-400 text-[11px]">
                  No accounts tracked yet. Register relatives, tenants or shopkeepers above!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic transaction logger form / ledger registration (center column) */}
        <div className="lg:col-span-2 space-y-4">
          
          {activeSubTab === 'register' ? (
            /* Register contact form */
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl shadow-xs space-y-4">
              <h4 className="font-bold text-slate-850 dark:text-white flex items-center gap-2 text-xs uppercase">
                <UserPlus className="w-5 h-5 text-indigo-500" />
                Register New Person Account
              </h4>

              <form onSubmit={handleRegisterPerson} className="space-y-4 text-xs">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Person Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Sunny (Friend) or Ramesh (Grand Uncle)"
                    value={personName}
                    onChange={e => setPersonName(e.target.value)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Mobile Number (WhatsApp)</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. 9876543210"
                      value={mobile}
                      onChange={e => setMobile(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Short Address / City</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Shanti Nagar, block B"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    type="submit"
                    className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer"
                  >
                    Save Registration
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setActiveSubTab('log')}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Log Transaction Form */
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl shadow-xs space-y-4">
              <h4 className="font-bold text-slate-850 dark:text-white flex items-center gap-2 text-xs uppercase">
                <BookOpen className="w-4 h-4 text-indigo-500" />
                Record Transaction in Ledger
              </h4>

              <form onSubmit={handleLogUdhaar} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Select Account</label>
                    <select
                      value={selectedPersonId}
                      onChange={e => setSelectedPersonId(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    >
                      <option value="">-- Choose Account --</option>
                      {state.persons.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Lending Type</label>
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl mt-1">
                      <button
                        type="button"
                        onClick={() => setType('GIVEN')}
                        className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-colors cursor-pointer ${type === 'GIVEN' ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs' : 'text-slate-500'}`}
                      >
                        Money Given (Lent)
                      </button>
                      <button
                        type="button"
                        onClick={() => setType('TAKEN')}
                        className={`flex-1 py-1 text-[10px] font-bold rounded-lg transition-colors cursor-pointer ${type === 'TAKEN' ? 'bg-white dark:bg-slate-800 text-rose-500 shadow-xs' : 'text-slate-500'}`}
                      >
                        Money Taken (Borrowed)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.amount}</label>
                    <input 
                      type="number" 
                      required
                      placeholder="₹0"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.date}</label>
                    <input 
                      type="date" 
                      required
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">Due Date (Optional)</label>
                    <input 
                      type="date" 
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                      className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450">{t.notes}</label>
                  <textarea 
                    rows={2}
                    placeholder="Short summary of this lending transaction..."
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    className="w-full mt-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white resize-none"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={!selectedPersonId}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Log Udhaar Entry
                </button>
              </form>
            </div>
          )}

          {/* Active ledger entries history mapping */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl shadow-xs space-y-4">
            <h5 className="font-bold text-slate-850 dark:text-slate-200 text-xs tracking-wider uppercase border-b pb-2">
              Recent Udhaar Logs & Settlements History
            </h5>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {state.udhaarEntries.length > 0 ? (
                state.udhaarEntries.map(e => (
                  <div 
                    key={e.id}
                    className={`p-3 rounded-xl flex items-center justify-between border ${e.settled ? 'border-dashed border-slate-200 dark:border-slate-850 opacity-60' : 'border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950'}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${e.type === 'GIVEN' ? 'bg-emerald-100/40 text-emerald-600' : 'bg-rose-100/40 text-rose-500'}`}>
                        {e.type === 'GIVEN' ? '+' : '-'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-slate-800 dark:text-slate-100 text-xs">{e.personName}</p>
                          <span className={`text-[9px] font-bold uppercase rounded px-1 ${e.type === 'GIVEN' ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600' : 'bg-red-50 dark:bg-rose-950 text-red-500'}`}>
                            {e.type === 'GIVEN' ? 'We Lent' : 'We Borrowed'}
                          </span>
                        </div>
                        {e.notes && <p className="text-xs text-slate-500 mt-0.5">{e.notes}</p>}
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-450">
                          <span>Logged: {e.date}</span>
                          {e.dueDate && (
                            <>
                              <span>•</span>
                              <span className="text-amber-600">Due: {e.dueDate}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pl-3 shrink-0">
                      <div className="text-right">
                        <p className={`font-bold text-xs ${e.settled ? 'text-slate-450 line-through' : 'text-slate-950 dark:text-white'}`}>₹{e.amount}</p>
                        {e.settled && <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">Settled</p>}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!e.settled && (
                          <>
                            <button
                              onClick={() => triggerWhatsAppReminder(e)}
                              title="Share reminder via WhatsApp"
                              className="p-1.5 bg-emerald-100/10 hover:bg-emerald-500/10 text-emerald-600 rounded-lg cursor-pointer transition-colors"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onSettleUdhaar(e.id)}
                              title="Mark as Settled"
                              className="p-1.5 bg-indigo-100/15 hover:bg-indigo-600 hover:text-white text-indigo-500 rounded-lg cursor-pointer transition"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => onDeleteUdhaar(e.id)}
                          className="p-1.5 bg-red-100/15 hover:bg-red-500/10 text-red-500 rounded-lg cursor-pointer transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No lending ledger entries added yet. Choose a contact and amount above to insert.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
