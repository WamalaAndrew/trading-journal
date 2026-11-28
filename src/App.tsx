/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useTrades } from './useTrades';
import { TradeForm, STRATEGY_OPTIONS } from './components/TradeForm';
import { TradeCard } from './components/TradeCard';
import { MonthlyTargetProgress } from './components/MonthlyTargetProgress';
import { CumulativeGrowthChart } from './components/CumulativeGrowthChart';
import { PerformanceChart } from './components/PerformanceChart';
import { StrategyPerformance } from './components/StrategyPerformance';
import { DailyPipsChart } from './components/DailyPipsChart';
import { RollingWinRateChart } from './components/RollingWinRateChart';
import { HourlyPerformanceChart } from './components/HourlyPerformanceChart';
import { WeeklyInsight } from './components/WeeklyInsight';
import { CalendarView } from './components/CalendarView';
import { getActualPips } from './utils/tradeCalculations';
import { ExportConfigModal } from './components/ExportConfigModal';
import { exportToCSV, exportToPDF } from './exportUtils';
import { ImportWizard } from './components/ImportWizard';
import { FrvpStrategyModal, StrategyHubKey } from './components/FrvpStrategyModal';
import { FRVP_TEMPLATES, IDM_TEMPLATES } from './data/strategyTemplates';
import { Plus, ListFilter, TrendingUp, Activity, Download, Moon, Sun, Search, Calendar, LogIn, LogOut, Upload, Sparkles, Loader2, Layers, Crosshair } from 'lucide-react';
import { auth } from './firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Toaster, toast } from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';

export default function App() {
  const { trades, addTrade, updateTrade, deleteTrade } = useTrades();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isExportConfigOpen, setIsExportConfigOpen] = useState(false);
  const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
  const [activeStrategyHub, setActiveStrategyHub] = useState<StrategyHubKey>('idm');
  const [bannerStrategy, setBannerStrategy] = useState<StrategyHubKey>('idm');
  const [templateToApply, setTemplateToApply] = useState<any>(null);
  const [editTrade, setEditTrade] = useState<any>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  const [user, setUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  // Analysis states
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  // Filtering states
  const [searchPair, setSearchPair] = useState('');
  const [searchNotes, setSearchNotes] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterStrategy, setFilterStrategy] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    // Initial theme setup
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
    
    // Auth Listener
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      setUser(user);
      setAuthChecking(false);
    });

    return () => unsubscribeAuth();
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
  };

  const toggleTheme = () => {
    if (theme === 'dark') {
      document.documentElement.classList.remove('dark');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      setTheme('dark');
    }
  };

  // Monthly stats
  const currentMonthDate = new Date();
  const currentMonth = currentMonthDate.getMonth();
  const currentYear = currentMonthDate.getFullYear();
  
  const monthlyTrades = trades.filter(t => {
    const d = new Date(t.dateTime);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const mTotalTrades = monthlyTrades.length;
  const mWins = monthlyTrades.filter(t => t.resultStatus === 'Win').length;
  const mWinRate = mTotalTrades > 0 ? Math.round((mWins / mTotalTrades) * 100) : 0;
  const mTotalPips = monthlyTrades.reduce((acc, t) => acc + getActualPips(t), 0);

  const formatPips = (pips: number) => {
    return Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(pips);
  };

  // Overall Quick stats
  const totalTrades = trades.length;
  const wins = trades.filter(t => t.resultStatus === 'Win').length;
  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;
  const totalPips = trades.reduce((acc, t) => acc + getActualPips(t), 0);

  // Streak Calculation
  let currentStreakType: 'Win' | 'Loss' | 'None' = 'None';
  let currentStreakCount = 0;
  
  let maxWinStreak = 0;
  let maxLossStreak = 0;

  const closedTrades = trades.filter(t => t.resultStatus !== 'Open/Pending');
  if (closedTrades.length > 0) {
    const mostRecentStatus = closedTrades[0].resultStatus;
    if (mostRecentStatus === 'Win') {
      currentStreakType = 'Win';
      for (const t of closedTrades) {
        if (t.resultStatus === 'Win') currentStreakCount++;
        else break;
      }
    } else if (mostRecentStatus === 'Loss') {
      currentStreakType = 'Loss';
      for (const t of closedTrades) {
        if (t.resultStatus === 'Loss') currentStreakCount++;
        else break;
      }
    }

    // Calculate max streaks
    let runningWin = 0;
    let runningLoss = 0;
    const chronologicalTrades = [...closedTrades].reverse();
    chronologicalTrades.forEach(t => {
        if (t.resultStatus === 'Win') {
            runningWin++;
            runningLoss = 0;
            if (runningWin > maxWinStreak) maxWinStreak = runningWin;
        } else if (t.resultStatus === 'Loss') {
            runningLoss++;
            runningWin = 0;
            if (runningLoss > maxLossStreak) maxLossStreak = runningLoss;
        } else {
            runningWin = 0;
            runningLoss = 0;
        }
    });
  }

  // Filtered Trades
  const filteredTrades = trades.filter(t => {
    if (searchPair && !t.pair.toLowerCase().includes(searchPair.toLowerCase())) return false;
    if (searchNotes) {
      const q = searchNotes.toLowerCase();
      const inNotes = t.notes?.toLowerCase().includes(q);
      const inDidWell = t.didWell?.toLowerCase().includes(q);
      const inWouldChange = t.wouldChange?.toLowerCase().includes(q);
      if (!inNotes && !inDidWell && !inWouldChange) return false;
    }
    if (filterStatus !== 'All' && t.resultStatus !== filterStatus) return false;
    if (filterStrategy !== 'All' && (!t.strategyTags || !t.strategyTags.includes(filterStrategy))) return false;
    
    if (dateFrom) {
      if (new Date(t.dateTime) < new Date(dateFrom)) return false;
    }
    if (dateTo) {
      if (new Date(t.dateTime) > new Date(dateTo + 'T23:59:59')) return false;
    }
    return true;
  });

  const pairStats = trades.reduce((acc, t) => {
    if (!acc[t.pair]) {
      acc[t.pair] = { wins: 0, total: 0, pips: 0 };
    }
    acc[t.pair].total++;
    if (t.resultStatus === 'Win') acc[t.pair].wins++;
    acc[t.pair].pips += getActualPips(t);
    return acc;
  }, {} as Record<string, { wins: number, total: number, pips: number }>);
  
  let topPair = { name: '-', winRate: 0, pips: 0, total: 0 };
  for (const [pair, stats] of Object.entries(pairStats)) {
    const rate = stats.total > 0 ? (stats.wins / stats.total) * 100 : 0;
    if (rate > topPair.winRate) {
       topPair = { name: pair, winRate: rate, pips: stats.pips, total: stats.total };
    } else if (rate === topPair.winRate && stats.total > 0) {
       if (stats.pips > topPair.pips || topPair.total === 0) {
           topPair = { name: pair, winRate: rate, pips: stats.pips, total: stats.total };
       }
    }
  }

  const filteredClosedTrades = filteredTrades.filter(t => t.resultStatus !== 'Open/Pending');
  let validRRCount = 0;
  const filteredAvgRR = filteredClosedTrades.reduce((acc, t) => {
    if (t.stopLossPips && t.stopLossPips > 0) {
      validRRCount++;
      return acc + (getActualPips(t) / t.stopLossPips);
    }
    return acc;
  }, 0);
  const avgRRDisplay = validRRCount > 0 ? (filteredAvgRR / validRRCount).toFixed(2) : '0.00';

  const handleAnalysis = async () => {
    if (filteredClosedTrades.length === 0) {
      toast.error('No closed trades to analyze');
      return;
    }
    setAnalysisLoading(true);
    setAnalysisResult(null);
    try {
      const tradesText = filteredClosedTrades
        .filter(t => t.didWell || t.wouldChange || t.notes)
        .map(t => `Trade (${t.resultStatus}):\nDid well: ${t.didWell || '-'}\nWould change: ${t.wouldChange || '-'}\nNotes: ${t.notes || '-'}`)
        .join('\n\n');

      if (!tradesText.trim()) {
        toast.error('No notes found in these trades to analyze.');
        setAnalysisLoading(false);
        return;
      }

      const response = await fetch('/api/analyze-performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tradesText })
      });
      
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
         throw new Error("API endpoint not found. This feature requires a backend server and won't work on purely static hosting like standard Vercel deployments.");
      }

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setAnalysisResult(data.result);
    } catch (e: any) {
       toast.error(e.message || 'Error analyzing trades');
    } finally {
       setAnalysisLoading(false);
    }
  };

  const handleSelectTemplate = (templateData: any) => {
    setTemplateToApply(templateData);
    setEditTrade(null);
    if (!user) {
      toast('Please sign in with Google to log trades to your personal journal.', { icon: '🔐' });
      handleLogin();
      return;
    }
    setIsFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 pb-20 transition-colors duration-200">
      <Toaster position="bottom-right" />
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-200">
        <div className="max-w-5xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
              <img src="/logo.jpg" alt="AlphaLog" className="w-full h-full object-cover" onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement?.classList.add('bg-indigo-600', 'shadow-[0_0_15px_-4px_rgba(79,70,229,0.6)]');
                e.currentTarget.parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-activity text-white"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>';
              }} />
            </div>
            <h1 className="text-xl font-mono font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">AlphaLog</h1>
          </div>
          <div className="flex items-center gap-2 md:gap-3">
            <button 
              onClick={() => {
                setActiveStrategyHub('frvp');
                setIsStrategyModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer"
              title="FRVP POC Bounce v7.1 Strategy & Templates"
            >
              <Layers className="w-4 h-4 text-amber-500" />
              <span className="hidden md:inline">FRVP v7.1</span>
              <span className="md:hidden">FRVP</span>
            </button>
            <button 
              onClick={() => {
                setActiveStrategyHub('idm');
                setIsStrategyModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer"
              title="Inducement Engine Liquidity Targets [MarkitTick]"
            >
              <Crosshair className="w-4 h-4 text-cyan-500" />
              <span className="hidden md:inline">IDM Engine</span>
              <span className="md:hidden">IDM</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-cyan-500 text-zinc-950 font-bold">New</span>
            </button>
            <button 
              onClick={toggleTheme}
              className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            {user ? (
              <>
                <button 
                  onClick={handleLogout}
                  className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-full transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => {
                    setTemplateToApply(null);
                    setEditTrade(null);
                    setIsFormOpen(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 rounded-full font-medium hover:bg-zinc-800 dark:hover:bg-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">Log Trade</span>
                </button>
              </>
            ) : (
              <button 
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-500 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In with Google</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-6 mt-8">
        {authChecking ? (
           <div className="flex justify-center items-center h-64">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
           </div>
        ) : !user ? (
           <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
             <div className="w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center overflow-hidden">
                <img src="/logo.jpg" alt="AlphaLog" className="w-full h-full object-cover" onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement?.classList.add('bg-indigo-600', 'shadow-[0_0_15px_-4px_rgba(79,70,229,0.6)]');
                  e.currentTarget.parentElement!.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-activity text-white"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>';
                }} />
             </div>
             <h2 className="text-xl font-medium text-zinc-900 dark:text-zinc-100 mb-2">Welcome to AlphaLog</h2>
             <p className="text-zinc-500 dark:text-zinc-400 mb-6 max-w-sm mx-auto">Sign in to start tracking your trading performance and journal entries securely.</p>
             <div className="flex flex-wrap items-center justify-center gap-3">
               <button 
                  onClick={handleLogin}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In with Google
                </button>
                <button 
                  onClick={() => {
                    setActiveStrategyHub('frvp');
                    setIsStrategyModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-lg font-medium hover:bg-amber-500/20 transition-colors cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-amber-500" />
                  FRVP v7.1 Templates
                </button>
                <button 
                  onClick={() => {
                    setActiveStrategyHub('idm');
                    setIsStrategyModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 rounded-lg font-medium hover:bg-cyan-500/20 transition-colors cursor-pointer"
                >
                  <Crosshair className="w-4 h-4 text-cyan-500" />
                  Inducement Engine [MarkitTick]
                </button>
             </div>
           </div>
        ) : (
          <>
            {/* Strategy Spotlight Banner */}
            <div className={`bg-gradient-to-r ${
              bannerStrategy === 'idm'
                ? 'from-cyan-500/10 via-cyan-500/5 border-cyan-500/30'
                : 'from-amber-500/10 via-amber-500/5 border-amber-500/30'
            } to-zinc-900/10 border rounded-2xl p-4 sm:p-5 mb-8 shadow-sm transition-colors`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    bannerStrategy === 'idm'
                      ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-500'
                      : 'bg-amber-500/20 border-amber-500/30 text-amber-500'
                  }`}>
                    {bannerStrategy === 'idm' ? <Crosshair className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-bold font-mono text-zinc-900 dark:text-zinc-100">
                        {bannerStrategy === 'idm'
                          ? 'Inducement Engine Liquidity Targets [MarkitTick]'
                          : 'FRVP POC Bounce + Sweep&Reclaim / CHoCH-BOS (v7.1)'}
                      </h3>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        bannerStrategy === 'idm'
                          ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30'
                      }`}>
                        Pine Script v6
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      {bannerStrategy === 'idm'
                        ? 'Swing 5 IDM Pools • 50 Active Memory • BOS/CHoCH Shifts • ATR-Adaptive SL (1x) • 3-Tier Void Targets (1R / 2R / 3R)'
                        : 'Multi-session volume profile levels • Fast sweep & reclaim candle closes • Williams 5-bar fractals • v7 Inverse Retests'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <div className="inline-flex rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 p-0.5">
                    <button
                      onClick={() => setBannerStrategy('frvp')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        bannerStrategy === 'frvp'
                          ? 'bg-amber-500 text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      FRVP v7.1
                    </button>
                    <button
                      onClick={() => setBannerStrategy('idm')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                        bannerStrategy === 'idm'
                          ? 'bg-cyan-500 text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                      }`}
                    >
                      IDM Engine
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      setActiveStrategyHub(bannerStrategy);
                      setIsStrategyModalOpen(true);
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-2 font-semibold text-xs rounded-xl shadow-sm transition-all whitespace-nowrap cursor-pointer ${
                      bannerStrategy === 'idm'
                        ? 'bg-cyan-500 hover:bg-cyan-600 text-zinc-950'
                        : 'bg-amber-500 hover:bg-amber-600 text-zinc-950'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      Explore {bannerStrategy === 'idm' ? IDM_TEMPLATES.length : FRVP_TEMPLATES.length} Templates &amp; Script
                    </span>
                  </button>
                </div>
              </div>

              <div className={`mt-3 pt-3 border-t flex flex-wrap items-center gap-2 ${
                bannerStrategy === 'idm' ? 'border-cyan-500/20' : 'border-amber-500/20'
              }`}>
                <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mr-1">Quick-load templates:</span>
                {(bannerStrategy === 'idm' ? IDM_TEMPLATES : FRVP_TEMPLATES).map(tpl => (
                  <button
                    key={tpl.id}
                    onClick={() => handleSelectTemplate(tpl.data)}
                    className={`text-[11px] px-2.5 py-1 rounded-md bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 transition-colors flex items-center gap-1 cursor-pointer ${
                      bannerStrategy === 'idm'
                        ? 'hover:bg-cyan-50 dark:hover:bg-cyan-500/10'
                        : 'hover:bg-amber-50 dark:hover:bg-amber-500/10'
                    }`}
                  >
                    <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">{tpl.data.pair}</span>
                    <span className="text-zinc-400">·</span>
                    <span>{tpl.badge}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
           <div className="col-span-2 lg:col-span-6 mb-1 mt-2">
             <h2 className="text-sm font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">Performance Snapshot</h2>
           </div>
          
           <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
             <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Win Rate</p>
             <p className="text-3xl font-mono text-zinc-900 dark:text-zinc-100 mb-1">{winRate}%</p>
             <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">{totalTrades} trades logged</p>
           </div>
           
           <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
             <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Net Pips</p>
             <p className={`text-3xl font-mono mb-1 ${totalPips >= 0 ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
              {totalPips >= 0 && totalPips !== 0 ? '+' : ''}{formatPips(totalPips)}
             </p>
             <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium pb-[1px]">overall profit/loss</p>
           </div>

           <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm col-span-2 lg:col-span-1 flex flex-col justify-center relative overflow-hidden">
             <div className="relative z-10">
               <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Top Pair</p>
               <p className="text-3xl font-mono text-zinc-900 dark:text-zinc-100 mb-1">{topPair.name !== '-' ? topPair.name : 'N/A'}</p>
               <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
                 {topPair.total > 0 ? `${Math.round(topPair.winRate)}% WR (${formatPips(topPair.pips)} pips)` : '-'}
               </p>
             </div>
           </div>

           <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm col-span-2 lg:col-span-1 flex flex-col justify-center relative overflow-hidden">
             <div className="relative z-10">
               <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">Active Streak</p>
               <p className={`text-3xl font-mono mb-1 ${currentStreakType === 'Win' ? 'text-emerald-500 dark:text-emerald-400' : currentStreakType === 'Loss' ? 'text-red-500 dark:text-red-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
                 {currentStreakType !== 'None' ? `${currentStreakCount} ${currentStreakType}s` : 'None'}
               </p>
               <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium pb-[1px]">consecutive outcomes</p>
             </div>
             {currentStreakType === 'Win' && currentStreakCount > 2 && (
               <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 opacity-10 pointer-events-none">
                 <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="currentColor" className="text-emerald-500"><path d="M12 2c0 0-4.5 4.5-4.5 10s3 8.5 4.5 9 4.5-3.5 4.5-9-4.5-10-4.5-10z"/></svg>
               </div>
             )}
           </div>

           <div className="bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl p-5 shadow-sm flex flex-col justify-between hidden lg:flex">
             <div>
               <p className="text-sm text-indigo-700 dark:text-indigo-500/80 mb-2">Max Streaks</p>
               <div className="flex items-center gap-4">
                 <div>
                   <p className="text-lg font-mono text-emerald-600 dark:text-emerald-400 font-bold">{maxWinStreak} <span className="text-xs font-sans font-medium opacity-80">W</span></p>
                 </div>
                 <div className="h-4 w-px bg-indigo-200 dark:bg-indigo-800"></div>
                 <div>
                   <p className="text-lg font-mono text-red-600 dark:text-red-400 font-bold">{maxLossStreak} <span className="text-xs font-sans font-medium opacity-80">L</span></p>
                 </div>
               </div>
             </div>
             <p className="text-xs text-indigo-600/70 dark:text-indigo-500/60 font-medium pb-[1px] mt-2">longest consecutive</p>
           </div>
           
            <MonthlyTargetProgress currentPips={mTotalPips} />
        </div>

        {/* Trade Charts & Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8" id="charts-export-container">
          <WeeklyInsight trades={filteredTrades} />
          <StrategyPerformance trades={filteredTrades} />
          <CumulativeGrowthChart trades={filteredTrades} />
          <PerformanceChart trades={filteredTrades} />
          <DailyPipsChart trades={filteredTrades} />
          <RollingWinRateChart trades={filteredTrades} />
          <HourlyPerformanceChart trades={filteredTrades} />
        </div>

        {/* Toolbar (Search, Filter, Export) */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 mb-6 flex flex-col gap-4 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="w-full md:w-auto flex-1">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wide">Search Pair</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                placeholder="e.g. BTCUSD" 
                value={searchPair}
                onChange={(e) => setSearchPair(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>

          <div className="w-full md:w-auto flex-1">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wide">Search Notes</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                placeholder="e.g. news, missed entry..." 
                value={searchNotes}
                onChange={(e) => setSearchNotes(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>
          
          <div className="w-full md:w-auto">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wide">Result Status</label>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 appearance-none cursor-pointer min-w-[120px]"
            >
              <option value="All">All Results</option>
              <option value="Win">Win</option>
              <option value="Loss">Loss</option>
              <option value="Breakeven">Breakeven</option>
              <option value="Open/Pending">Open/Pending</option>
            </select>
          </div>

          <div className="w-full md:w-auto">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wide">Strategy</label>
            <select 
              value={filterStrategy}
              onChange={(e) => setFilterStrategy(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 appearance-none cursor-pointer min-w-[120px]"
            >
              <option value="All">All Strategies</option>
              {STRATEGY_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div className="w-full md:w-auto flex gap-2">
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wide">From Date</label>
              <div className="relative">
                 <input 
                  type="date" 
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wide">To Date</label>
              <div className="relative">
                <input 
                  type="date" 
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>
            </div>
          </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-end justify-between border-t border-zinc-100 dark:border-zinc-800 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg">
                <Activity className="w-4 h-4 text-zinc-500" />
                <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Avg Realized R:R (Filtered):</span>
                <span className={`text-sm font-bold font-mono ${Number(avgRRDisplay) > 0 ? 'text-emerald-500' : Number(avgRRDisplay) < 0 ? 'text-red-500' : 'text-zinc-500'}`}>
                  {Number(avgRRDisplay) > 0 ? '+' : ''}{avgRRDisplay}R
                </span>
              </div>
              
              <button
                onClick={handleAnalysis}
                disabled={analysisLoading}
                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded-lg font-medium text-sm transition-colors disabled:opacity-50"
              >
                {analysisLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Analyze Performance
              </button>
            </div>

            <div className="w-full md:w-auto pt-2 md:pt-0 flex flex-col sm:flex-row gap-2">
               <button 
              onClick={() => setIsImportOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg text-sm font-medium transition-colors"
            >
              <Upload className="w-4 h-4" />
              Import CSV
            </button>
             <button 
              onClick={() => exportToCSV(filteredTrades)}
              disabled={filteredTrades.length === 0}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
             <button 
              onClick={() => setIsExportConfigOpen(true)}
              disabled={filteredTrades.length === 0}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              PDF Report
            </button>
          </div>
        </div>
        </div>

        {analysisResult && (
          <div className="bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/10 dark:to-zinc-900 border border-indigo-100 dark:border-indigo-900/30 rounded-xl p-6 mb-6 shadow-sm relative">
            <button 
              onClick={() => setAnalysisResult(null)}
              className="absolute top-4 right-4 p-1 rounded-full text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:text-zinc-300 dark:hover:bg-zinc-800 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-medium text-indigo-900 dark:text-indigo-100">AI Performance Analysis</h2>
            </div>
            <div className="prose prose-sm dark:prose-invert prose-indigo max-w-none prose-p:leading-relaxed prose-li:my-1">
              <ReactMarkdown>{analysisResult}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* Trade List / Calendar */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4">
            <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <ListFilter className="w-5 h-5 text-indigo-500" />
              Journal Entries 
              <span className="text-sm text-zinc-500 dark:text-zinc-400 font-normal">({filteredTrades.length})</span>
            </h2>
            <div className="flex bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-lg w-full sm:w-auto">
              <button 
                onClick={() => setViewMode('list')}
                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                List View
              </button>
              <button 
                onClick={() => setViewMode('calendar')}
                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'calendar' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
              >
                Calendar View
              </button>
            </div>
          </div>

          {viewMode === 'calendar' ? (
            <CalendarView 
              trades={filteredTrades} 
              onEdit={(trade) => {
                setEditTrade(trade);
                setIsFormOpen(true);
              }}
              onDelete={deleteTrade}
            />
          ) : (
            filteredTrades.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 border-dashed rounded-2xl shadow-sm">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 mb-4">
                  <Search className="w-8 h-8 text-zinc-400 dark:text-zinc-600" />
                </div>
                <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-300 mb-2">No matching trades found</h3>
                <p className="text-zinc-500 dark:text-zinc-400 mb-6 max-w-sm mx-auto">Adjust your filters or start tracking new entries to populate your journal.</p>
                {trades.length === 0 && (
                  <button 
                    onClick={() => {
                      setEditTrade(null);
                      setIsFormOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20"
                  >
                    <Plus className="w-4 h-4" />
                    Add First Trade
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTrades.map(trade => (
                  <TradeCard 
                    key={trade.id} 
                    trade={trade} 
                    onEdit={() => {
                      setEditTrade(trade);
                      setIsFormOpen(true);
                    }}
                    onDelete={deleteTrade}
                  />
                ))}
              </div>
            )
          )}
        </div>
          </>
        )}
      </main>

      {isFormOpen && user && (
        <TradeForm
          initialData={editTrade || templateToApply}
          onSubmit={async (tradeData) => {
            if (editTrade) {
              await updateTrade(editTrade.id, tradeData);
            } else {
              await addTrade(tradeData);
            }
            setTemplateToApply(null);
            setEditTrade(null);
          }} 
          onCancel={() => {
            setIsFormOpen(false);
            setTemplateToApply(null);
            setEditTrade(null);
          }} 
          onOpenStrategyModal={(strat) => {
            setActiveStrategyHub(strat || 'frvp');
            setIsStrategyModalOpen(true);
          }}
        />
      )}

      {isImportOpen && user && (
        <ImportWizard
          onImport={async (importedTrades) => {
            for (const t of importedTrades) {
              await addTrade(t as any);
            }
            toast.success(`Successfully imported ${importedTrades.length} trades.`);
          }}
          onClose={() => setIsImportOpen(false)}
        />
      )}
      
      {isExportConfigOpen && (
        <ExportConfigModal 
          onClose={() => setIsExportConfigOpen(false)}
          onExport={(options) => exportToPDF(filteredTrades, options)}
        />
      )}

      <FrvpStrategyModal 
        isOpen={isStrategyModalOpen}
        initialStrategy={activeStrategyHub}
        onClose={() => setIsStrategyModalOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />
    </div>
  );
}

