import React from 'react';
import { AppState, AppNotification, Language } from '../types';
import { translations } from '../utils/dummyData';
import { Bell, ShoppingCart, Coffee, ShieldAlert, CreditCard, ChevronRight, Check } from 'lucide-react';

interface NotificationCenterProps {
  state: AppState;
  language: Language;
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationCenter({ state, language, onMarkAsRead, onClearAll }: NotificationCenterProps) {
  const t = translations[language];

  // Filters
  const unreadCount = state.notifications.filter(n => !n.read).length;

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'grocery':
        return <ShoppingCart className="w-4 h-4 text-amber-500" />;
      case 'milk':
        return <Coffee className="w-4 h-4 text-blue-500" />;
      case 'recovery':
        return <ShieldAlert className="w-4 h-4 text-rose-500" />;
      case 'payment':
      case 'emi':
      case 'bill':
      default:
        return <CreditCard className="w-4 h-4 text-indigo-500" />;
    }
  };

  return (
    <div id="notifications-tab" className="max-w-3xl mx-auto space-y-4">
      
      {/* Header alert toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Bell className="w-5 h-5 text-slate-700 dark:text-slate-200" />
            {unreadCount > 0 && (
              <span className="absolute -top-[3px] -right-[2px] w-2.5 h-2.5 bg-red-500 rounded-full"></span>
            )}
          </div>
          <div>
            <h4 className="font-bold text-slate-850 dark:text-white text-xs tracking-wider uppercase">
              {t.notifications}
            </h4>
            <span className="text-[10px] text-slate-500 font-medium">
              You have {unreadCount} unread active bulletins
            </span>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={onClearAll}
            className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications Map Feed */}
      <div className="space-y-3">
        {state.notifications.length > 0 ? (
          state.notifications.map(item => (
            <div 
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${item.read ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/60 opacity-60' : 'bg-linear-to-r from-blue-50/15 to-white dark:from-slate-950 dark:to-slate-900 border-blue-100 dark:border-blue-900/35 shadow-xs'}`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-slate-100 dark:bg-slate-950 rounded-xl shrink-0">
                  {getAlertIcon(item.type)}
                </div>
                <div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                    {language === 'HI' ? item.textHi : item.textEn}
                  </p>
                  
                  {/* Metadata line */}
                  <div className="flex items-center gap-2.5 mt-2 text-[10px] text-slate-450 uppercase font-semibold">
                    <span className="text-indigo-500">{item.type} alert</span>
                    {item.dueDate && (
                      <>
                        <span>•</span>
                        <span className="text-amber-500">Action due: {item.dueDate}</span>
                      </>
                    )}
                    {item.amount && (
                      <>
                        <span>•</span>
                        <span>₹{item.amount.toLocaleString()}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {!item.read && (
                <button
                  onClick={() => onMarkAsRead(item.id)}
                  title="Mark as read"
                  className="p-1.5 bg-indigo-50 hover:bg-indigo-600 dark:bg-slate-950 dark:hover:bg-indigo-900 text-indigo-600 hover:text-white dark:text-indigo-400 rounded-lg cursor-pointer transition-colors shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="p-12 text-center text-slate-400 text-xs bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            Inbox is entirely clear! No active reminders or stock alerts.
          </div>
        )}
      </div>

    </div>
  );
}
