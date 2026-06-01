import React, { useState } from 'react';
import { AppState, Language, Expense, PaymentMethod, ExpenseCategory } from '../types';
import { translations } from '../utils/dummyData';
import { Brain, Mic, MessageSquare, Sparkles, Send, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface AiAssistantProps {
  state: AppState;
  language: Language;
  onAddExtractedExpense: (expense: Expense) => void;
}

export default function AiAssistant({ state, language, onAddExtractedExpense }: AiAssistantProps) {
  const t = translations[language];

  // Voice simulator input state
  const [voiceInput, setVoiceInput] = useState('');
  const [parsingVoice, setParsingVoice] = useState(false);
  const [voiceSuccessMsg, setVoiceSuccessMsg] = useState<string | null>(null);

  // AI Insights loading states
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insights, setInsights] = useState<{
    prediction: string;
    spendingAnalysis: string;
    savingsSuggestion: string;
    budgetRecommendation: string;
    smartInsights: string[];
  } | null>({
    prediction: language === 'HI' 
      ? 'अगले महीने गर्मी के बिजली के बिलों के कारण ₹1,500 की अधिक वृद्धि का अनुमान है।'
      : 'Predicted 6.4% rise in household overheads next month due to utility air-cooling bills.',
    spendingAnalysis: language === 'HI'
      ? 'किराना और दूध का खर्च कुल बजट का 45% है, जो संतुलित है लेकिन सब्जियां थोड़ा अधिक हो रही हैं।'
      : 'Dairy and basic grocery items dominate 45% of total budget. Veg spends exceeded the planned curve by ₹250.',
    savingsSuggestion: language === 'HI'
      ? 'स्थानीय थोक मंडी से खरीदारी कर के आप सब्जी तथा राशन पर प्रति वर्ष ₹3,500 की बचत कर सकते हैं।'
      : 'Sourcing vegetables directly from local wholesale markets rather than individual vendors yields ₹300 monthly savings.',
    budgetRecommendation: language === 'HI'
      ? 'पेट्रोल का बजट ₹1,500 से घटाकर ₹1,000 करने तथा सब्जी का बजट बढ़ाने की सिफारिश की जाती है।'
      : 'Recommending trimming fuel allowance cap by ₹500 to offset vegetable cost curve expansions.',
    smartInsights: [
      language === 'HI' ? 'सब्जी मंडी पर इस महीने 20% अधिक खर्चा हुआ है।' : 'Vegetables cost expands by 20% above average monthly threshold.',
      language === 'HI' ? 'दूध का खर्चा पिछले महीने से ₹500 ज़्यादा है।' : 'Doodh (Milk) monthly ledger total is ₹500 higher than baseline.'
    ]
  });

  // Query AI server directly for structured financial feedback
  const fetchAiInsights = async () => {
    setLoadingInsights(true);
    try {
      const response = await fetch('/api/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentState: state, language })
      });
      const data = await response.json();
      if (data.success) {
        setInsights({
          prediction: data.prediction,
          spendingAnalysis: data.spendingAnalysis,
          savingsSuggestion: data.savingsSuggestion,
          budgetRecommendation: data.budgetRecommendation,
          smartInsights: data.smartInsights || []
        });
      }
    } catch (e) {
      console.error("AI Insights server query failure:", e);
    } finally {
      setLoadingInsights(false);
    }
  };

  // Submit Simulated Voice Command to server for Gemini extraction
  const handleVoiceEntrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voiceInput.trim()) return;

    setParsingVoice(true);
    setVoiceSuccessMsg(null);

    try {
      const response = await fetch('/api/voice-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phrase: voiceInput, language })
      });
      const data = await response.json();
      
      if (data.success && data.extracted) {
        const item = data.extracted;
        
        // Auto-add extracted item to ledger
        const newExpense: Expense = {
          id: 'exp_ai_' + Date.now(),
          name: item.name || "AI Voice Entry",
          amount: parseFloat(item.amount) || 200,
          category: (item.category as ExpenseCategory) || "Grocery",
          date: new Date().toISOString().split('T')[0],
          notes: item.notes || `Voice item logged via speech analysis`,
          paymentMethod: (item.paymentMethod as PaymentMethod) || "Cash",
          recordedBy: state.profile.familyMembers[0]?.name || "Admin"
        };

        onAddExtractedExpense(newExpense);
        
        // Display nice validation banner
        setVoiceSuccessMsg(
          language === 'HI'
            ? `✓ AI सहेजा गया: "${newExpense.name}" (₹${newExpense.amount}, ${newExpense.category}) खाता में जोड़ा गया!`
            : `✓ Auto-Saved: "${newExpense.name}" (₹${newExpense.amount}, Key: ${newExpense.category}) registered to ledger!`
        );
        setVoiceInput('');
      }
    } catch (err) {
      console.error("AI Transcription failed:", err);
    } finally {
      setParsingVoice(false);
    }
  };

  return (
    <div id="ai-tab" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Voice ledger console (Left) */}
      <div className="space-y-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b pb-2">
            <Mic className="w-5 h-5 text-indigo-500 animate-pulse" />
            <h4 className="font-bold text-slate-850 dark:text-white uppercase text-xs tracking-wider">
              {t.voiceEntry}
            </h4>
          </div>

          <p className="text-[11px] text-slate-500">
            {t.voicePromptHelp}
          </p>

          <form onSubmit={handleVoiceEntrySubmit} className="space-y-3.5 text-xs">
            <div>
              <textarea 
                rows={3}
                value={voiceInput}
                onChange={e => setVoiceInput(e.target.value)}
                placeholder={t.voiceInputPlaceholder}
                className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white resize-none"
              />
            </div>

            {voiceSuccessMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 font-semibold rounded-lg flex items-start gap-2 text-[11px]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{voiceSuccessMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={parsingVoice || !voiceInput.trim()}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {parsingVoice ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Gemini Auditing Speech...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {t.voicePromptAction}
                </>
              )}
            </button>
          </form>
        </div>

        {/* Hints widget */}
        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-4 rounded-xl space-y-2">
          <h5 className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-slate-550" />
            Suggested speech layout
          </h5>
          <div className="text-[10px] text-slate-550 space-y-1.5 leading-relaxed">
            <p>1. <span className="font-bold">"Petrol 500 rupees cash"</span> (Simple category & method mapping)</p>
            <p>2. <span className="font-bold">"Gas cylinder 1100 UPI by husband"</span> (Complex sharding context)</p>
            <p>3. <span className="font-bold">"Sabzi 150 cash"</span></p>
          </div>
        </div>
      </div>

      {/* 2. Large AI Financial reports and Insights (Span 2) */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Consulting button header */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-850 dark:text-white text-sm uppercase">
                {t.aiAssistant}
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Let Gemini analyze current ledgers, rations and outline savings recommendations.</p>
            </div>
          </div>

          <button
            onClick={fetchAiInsights}
            disabled={loadingInsights}
            className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl cursor-pointer shadow-xs select-none flex items-center justify-center gap-2"
          >
            {loadingInsights ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Interrogating AI model...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                {t.generateInsights}
              </>
            )}
          </button>
        </div>

        {/* AI Insight Bento Box Blocks Display */}
        {insights ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Prediction */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl space-y-2">
              <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">{t.prediction}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {insights.prediction}
              </p>
            </div>

            {/* 2. Spending Analysis */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl space-y-2">
              <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">{t.spendingAnalysis}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {insights.spendingAnalysis}
              </p>
            </div>

            {/* 3. Savings suggestion */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl space-y-2">
              <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">{t.savingsSuggestion}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {insights.savingsSuggestion}
              </p>
            </div>

            {/* 4. Budget cap recommendations */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-5 rounded-xl space-y-2">
              <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">{t.budgetRecommendation}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                {insights.budgetRecommendation}
              </p>
            </div>

            {/* 5. Smart insights bullet points list (Span full width) */}
            {insights.smartInsights && insights.smartInsights.length > 0 && (
              <div className="col-span-1 md:col-span-2 bg-indigo-50/20 dark:bg-slate-950 p-5 rounded-xl border border-indigo-100/50 dark:border-indigo-900/30 space-y-3">
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Fast Bulletins Bullets Info</p>
                <div className="space-y-2">
                  {insights.smartInsights.map((insightLine, id) => (
                    <div key={id} className="flex items-center gap-2 text-xs text-indigo-950 dark:text-indigo-200">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0"></span>
                      <p className="font-semibold">{insightLine}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-12 text-center text-slate-400 text-xs rounded-2xl">
            Tap the button above to invoke Gemini and run deep analysis on your home state variables!
          </div>
        )}

      </div>

    </div>
  );
}
