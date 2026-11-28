import React, { useState, useEffect } from 'react';
import {
  FRVP_TEMPLATES,
  FRVP_PINE_SCRIPT_CODE,
  IDM_TEMPLATES,
  IDM_PINE_SCRIPT_CODE,
  StrategyTemplateItem
} from '../data/strategyTemplates';
import { Trade } from '../types';
import {
  X,
  Copy,
  Check,
  Layers,
  SlidersHorizontal,
  Code2,
  BookOpen,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Flame,
  CheckCircle2,
  BookmarkPlus,
  Crosshair,
  Target
} from 'lucide-react';
import toast from 'react-hot-toast';

export type StrategyHubKey = 'frvp' | 'idm';

interface FrvpStrategyModalProps {
  isOpen: boolean;
  initialStrategy?: StrategyHubKey;
  onClose: () => void;
  onSelectTemplate: (templateData: Omit<Trade, 'id'>) => void;
}

export function FrvpStrategyModal({
  isOpen,
  initialStrategy = 'frvp',
  onClose,
  onSelectTemplate
}: FrvpStrategyModalProps) {
  const [activeStrategy, setActiveStrategy] = useState<StrategyHubKey>(initialStrategy);
  const [activeTab, setActiveTab] = useState<'visualizer' | 'templates' | 'pinescript' | 'rules'>('templates');
  const [copiedPine, setCopiedPine] = useState(false);

  const currentTemplates = activeStrategy === 'frvp' ? FRVP_TEMPLATES : IDM_TEMPLATES;
  const currentPineCode = activeStrategy === 'frvp' ? FRVP_PINE_SCRIPT_CODE : IDM_PINE_SCRIPT_CODE;

  const [selectedTemplate, setSelectedTemplate] = useState<StrategyTemplateItem>(currentTemplates[0]);
  const [visualModel, setVisualModel] = useState<'sweep' | 'choch' | 'inverse'>('sweep');
  const [idmVisualMode, setIdmVisualMode] = useState<'short_idm' | 'long_idm' | 'reference'>('short_idm');

  useEffect(() => {
    if (isOpen) {
      setActiveStrategy(initialStrategy);
      setSelectedTemplate(initialStrategy === 'frvp' ? FRVP_TEMPLATES[0] : IDM_TEMPLATES[0]);
    }
  }, [isOpen, initialStrategy]);

  useEffect(() => {
    setSelectedTemplate(activeStrategy === 'frvp' ? FRVP_TEMPLATES[0] : IDM_TEMPLATES[0]);
  }, [activeStrategy]);

  if (!isOpen) return null;

  const isIdm = activeStrategy === 'idm';

  const handleCopyPine = () => {
    navigator.clipboard.writeText(currentPineCode);
    setCopiedPine(true);
    toast.success(`${isIdm ? 'Inducement Engine' : 'FRVP v7.1'} Pine Script v6 copied!`);
    setTimeout(() => setCopiedPine(false), 2500);
  };

  const handleApplyTemplate = (tpl: StrategyTemplateItem) => {
    onSelectTemplate(tpl.data);
    onClose();
    toast.success(`Template applied: ${tpl.title}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-5xl my-6 relative flex flex-col max-h-[92vh] shadow-2xl overflow-hidden">

        {/* Modal Header */}
        <div className="flex flex-col gap-4 p-5 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 sticky top-0 z-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isIdm
                  ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-500'
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-500'
              }`}>
                {isIdm ? <Crosshair className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
                    {isIdm ? 'Inducement Engine Liquidity Targets' : 'FRVP POC Bounce v7.1'}
                  </h2>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                    isIdm
                      ? 'bg-cyan-100 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30'
                      : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                  }`}>
                    {isIdm ? 'MarkitTick • Pine v6' : 'Pine Script v6'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                  {isIdm
                    ? 'Swing 5 IDM Pools • 50 Active Memory • BOS/CHoCH • ATR-Adaptive SL & 3-Tier Void Targets'
                    : 'Volume Profile POC • Sweep & Reclaim • CHoCH-BOS • v7 Inverse Retest'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyPine}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                {copiedPine ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedPine ? 'Copied' : 'Copy Pine Script'}</span>
              </button>
              <button
                onClick={onClose}
                className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Strategy Switcher Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mr-1">
              Strategy:
            </span>
            <button
              onClick={() => setActiveStrategy('frvp')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                activeStrategy === 'frvp'
                  ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                  : 'bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>FRVP POC Bounce v7.1</span>
            </button>
            <button
              onClick={() => setActiveStrategy('idm')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                activeStrategy === 'idm'
                  ? 'bg-cyan-500 text-zinc-950 border-cyan-500 shadow-sm'
                  : 'bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>Inducement Engine [MarkitTick]</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 px-6 bg-zinc-50/70 dark:bg-zinc-950/40 gap-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab('templates')}
            className={`py-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'templates'
                ? isIdm
                  ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
                  : 'border-amber-500 text-amber-600 dark:text-amber-400 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Relatable Templates ({currentTemplates.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('visualizer')}
            className={`py-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'visualizer'
                ? isIdm
                  ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
                  : 'border-amber-500 text-amber-600 dark:text-amber-400 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Interactive Visual Diagram</span>
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`py-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'rules'
                ? isIdm
                  ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
                  : 'border-amber-500 text-amber-600 dark:text-amber-400 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{isIdm ? 'Rules & MarkitTick Inputs' : 'Strategy Rules & Logic'}</span>
          </button>
          <button
            onClick={() => setActiveTab('pinescript')}
            className={`py-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'pinescript'
                ? isIdm
                  ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400 font-semibold'
                  : 'border-amber-500 text-amber-600 dark:text-amber-400 font-semibold'
                : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Pine Script v6 Code</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-6 flex-1">

          {/* TAB 1: RELATABLE TEMPLATES */}
          {activeTab === 'templates' && (
            <div className="space-y-6">
              <div className={`bg-gradient-to-r ${
                isIdm
                  ? 'from-cyan-500/10 via-cyan-500/5 border-cyan-500/20'
                  : 'from-amber-500/10 via-amber-500/5 border-amber-500/20'
              } to-transparent border rounded-xl p-4 sm:p-5`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <BookmarkPlus className={`w-4 h-4 ${isIdm ? 'text-cyan-500' : 'text-amber-500'}`} />
                      {isIdm
                        ? 'Inducement Engine [MarkitTick] Templates'
                        : 'Pre-Built Relatable Trade Templates'}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                      Select any template below to examine real-world market context, execution logic, psychological notes, and immediately log it into your journal.
                    </p>
                  </div>
                  <button
                    onClick={() => handleApplyTemplate(selectedTemplate)}
                    className={`flex items-center justify-center gap-2 px-4 py-2 font-semibold text-xs sm:text-sm rounded-lg shadow-md transition-colors whitespace-nowrap cursor-pointer ${
                      isIdm
                        ? 'bg-cyan-500 hover:bg-cyan-600 text-zinc-950'
                        : 'bg-amber-500 hover:bg-amber-600 text-zinc-950'
                    }`}
                  >
                    <span>Use Selected Template</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Template Selector Grid */}
              <div className={`grid grid-cols-1 gap-3 ${currentTemplates.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-5'}`}>
                {currentTemplates.map((tpl) => {
                  const isSelected = selectedTemplate.id === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => setSelectedTemplate(tpl)}
                      className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between cursor-pointer ${
                        isSelected
                          ? isIdm
                            ? 'border-cyan-500 bg-cyan-50/50 dark:bg-cyan-500/10 ring-1 ring-cyan-500/50'
                            : 'border-amber-500 bg-amber-50/50 dark:bg-amber-500/10 ring-1 ring-amber-500/50'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <span className="font-mono font-bold text-xs uppercase text-zinc-900 dark:text-zinc-100">
                            {tpl.data.pair}
                          </span>
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            tpl.direction.includes('Long') ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' :
                            tpl.direction.includes('Short') ? 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-300' :
                            'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                          }`}>
                            {tpl.direction}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 line-clamp-2 mb-2">
                          {tpl.title}
                        </p>
                      </div>
                      <span className="text-[11px] text-zinc-500 font-mono">
                        {tpl.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Template Deep-Dive Card */}
              <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        isIdm
                          ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                      }`}>
                        {selectedTemplate.badge}
                      </span>
                      <span className="text-xs font-mono text-zinc-500">
                        Model: {selectedTemplate.pineModel}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                      {selectedTemplate.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                      {selectedTemplate.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleApplyTemplate(selectedTemplate)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs sm:text-sm rounded-lg transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
                    >
                      <span>Load into Trade Form</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Key Metrics Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800/80">
                    <span className="text-[11px] text-zinc-500 uppercase tracking-wider block">Entry Price</span>
                    <span className="text-base font-mono font-bold text-zinc-900 dark:text-zinc-100">
                      {selectedTemplate.data.entryPrice}
                    </span>
                  </div>
                  <div className="p-3 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800/80">
                    <span className="text-[11px] text-zinc-500 uppercase tracking-wider block">Stop Loss (Risk)</span>
                    <span className="text-base font-mono font-bold text-red-500">
                      {selectedTemplate.data.stopLossPrice} ({selectedTemplate.data.stopLossPips}p)
                    </span>
                  </div>
                  <div className="p-3 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800/80">
                    <span className="text-[11px] text-zinc-500 uppercase tracking-wider block">Target (R:R)</span>
                    <span className="text-base font-mono font-bold text-emerald-500">
                      {selectedTemplate.data.takeProfitPrice} (1:{selectedTemplate.data.takeProfitRR}R)
                    </span>
                  </div>
                  <div className="p-3 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800/80">
                    <span className="text-[11px] text-zinc-500 uppercase tracking-wider block">Result</span>
                    <span className={`text-base font-mono font-bold ${
                      (selectedTemplate.data.resultPips ?? 0) >= 0 ? 'text-emerald-500' : 'text-red-500'
                    }`}>
                      {(selectedTemplate.data.resultPips ?? 0) > 0 ? '+' : ''}{selectedTemplate.data.resultPips} pips ({selectedTemplate.data.resultStatus})
                    </span>
                  </div>
                </div>

                {/* Setup Summary */}
                <div className="space-y-2">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    Trade Context &amp; Market Dynamics
                  </h5>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 p-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 leading-relaxed">
                    {selectedTemplate.setupSummary}
                  </p>
                </div>

                {/* Rules Checklist */}
                <div className="space-y-2">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    {isIdm ? 'Inducement Engine Rules Checklist Passed' : 'FRVP Strategy Rules Checklist Passed'}
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedTemplate.rulesPassed.map((rule, idx) => (
                      <div key={idx} className="flex items-start gap-2 p-2.5 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{rule}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Trade Reflection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3.5 bg-indigo-50 dark:bg-indigo-500/5 rounded-lg border border-indigo-100 dark:border-indigo-500/20 space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                      What I Did Well
                    </span>
                    <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200">
                      {selectedTemplate.data.didWell}
                    </p>
                  </div>
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-500/5 rounded-lg border border-amber-100 dark:border-amber-500/20 space-y-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                      What I Would Change / Key Takeaway
                    </span>
                    <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200">
                      {selectedTemplate.data.wouldChange}
                    </p>
                  </div>
                </div>

                {/* Key Lesson */}
                <div className={`p-3 border rounded-lg flex items-center gap-3 ${
                  isIdm
                    ? 'bg-cyan-500/10 border-cyan-500/20'
                    : 'bg-amber-500/10 border-amber-500/20'
                }`}>
                  <Flame className={`w-4 h-4 shrink-0 ${isIdm ? 'text-cyan-500' : 'text-amber-500'}`} />
                  <p className={`text-xs font-medium ${
                    isIdm ? 'text-cyan-800 dark:text-cyan-300' : 'text-amber-800 dark:text-amber-300'
                  }`}>
                    <strong className="font-semibold">Golden Rule:</strong> {selectedTemplate.keyLesson}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE VISUAL DIAGRAM */}
          {activeTab === 'visualizer' && !isIdm && (
            <div className="space-y-6">
              {/* FRVP Model Switcher */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setVisualModel('sweep')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    visualModel === 'sweep'
                      ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  ⚡ v6 Model 1: Sweep &amp; Reclaim (Fast Reclaim)
                </button>
                <button
                  onClick={() => setVisualModel('choch')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    visualModel === 'choch'
                      ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  🎯 v5 Model 2: CHoCH + BOS (Fractal Confirmation)
                </button>
                <button
                  onClick={() => setVisualModel('inverse')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    visualModel === 'inverse'
                      ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  🔄 v7 Model 3: Inverse Trade (Level FLIP &amp; Retest)
                </button>
              </div>

              {/* FRVP SVG Diagram */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 sm:p-6 overflow-hidden relative shadow-inner">
                <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-mono text-xs font-bold text-zinc-300 uppercase">
                      {visualModel === 'sweep' && 'Sweep & Reclaim Long Setup Visualizer'}
                      {visualModel === 'choch' && 'CHoCH + BOS Short Setup Visualizer (Williams 5-Bar)'}
                      {visualModel === 'inverse' && 'v7 Level FLIP -> Short INV Setup Visualizer'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-500">
                    Session Profile + Pine Box Draw Engine
                  </span>
                </div>

                <div className="w-full h-80 sm:h-96 relative flex items-center justify-center">
                  <svg className="w-full h-full" viewBox="0 0 800 360" fill="none">
                    <line x1="40" y1="60" x2="760" y2="60" stroke="#27272a" strokeDasharray="3 3" />
                    <line x1="40" y1="120" x2="760" y2="120" stroke="#27272a" strokeDasharray="3 3" />
                    <line x1="40" y1="180" x2="760" y2="180" stroke="#27272a" strokeDasharray="3 3" />
                    <line x1="40" y1="240" x2="760" y2="240" stroke="#27272a" strokeDasharray="3 3" />
                    <line x1="40" y1="300" x2="760" y2="300" stroke="#27272a" strokeDasharray="3 3" />

                    <rect x="40" y="40" width="130" height="280" fill="#18181b" rx="6" stroke="#27272a" />
                    <text x="50" y="58" fill="#a1a1aa" fontSize="10" fontFamily="monospace" fontWeight="bold">DAY -1 SESSION</text>

                    <rect x="50" y="80" width="45" height="10" fill="#3f3f46" rx="2" />
                    <rect x="50" y="100" width="65" height="10" fill="#3f3f46" rx="2" />
                    <rect x="50" y="120" width="90" height="10" fill="#3f3f46" rx="2" />
                    <rect x="50" y="140" width="110" height="10" fill="#f59e0b" rx="2" opacity="0.9" />
                    <rect x="50" y="160" width="85" height="10" fill="#3f3f46" rx="2" />
                    <rect x="50" y="180" width="70" height="10" fill="#3f3f46" rx="2" />
                    <rect x="50" y="200" width="50" height="10" fill="#3f3f46" rx="2" />

                    <line x1="170" y1="90" x2="760" y2="90" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="4 4" />
                    <text x="710" y="85" fill="#60a5fa" fontSize="10" fontFamily="monospace">VAH</text>

                    <line x1="170" y1="145" x2="760" y2="145" stroke="#f59e0b" strokeWidth="2.5" />
                    <text x="690" y="140" fill="#f59e0b" fontSize="11" fontFamily="monospace" fontWeight="bold">ACTIVE POC</text>

                    <line x1="170" y1="210" x2="760" y2="210" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="4 4" />
                    <text x="710" y="225" fill="#60a5fa" fontSize="10" fontFamily="monospace">VAL</text>

                    {visualModel === 'sweep' && (
                      <g>
                        <path d="M 190 145 Q 240 70 290 65" fill="none" stroke="#10b981" strokeWidth="2.5" />
                        <rect x="230" y="45" width="125" height="18" fill="#064e3b" rx="4" />
                        <text x="236" y="58" fill="#34d399" fontSize="9" fontFamily="monospace">1. Move Away &gt;= 1.5 ATR</text>
                        <path d="M 290 65 Q 350 70 390 145" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="2 2" />
                        <circle cx="390" cy="145" r="4" fill="#f59e0b" />
                        <text x="365" y="132" fill="#f59e0b" fontSize="9" fontFamily="monospace">2. Touch POC</text>
                        <line x1="420" y1="130" x2="420" y2="175" stroke="#ef4444" strokeWidth="1.5" />
                        <rect x="415" y="140" width="10" height="25" fill="#ef4444" />
                        <line x1="440" y1="140" x2="440" y2="195" stroke="#ef4444" strokeWidth="1.5" />
                        <rect x="435" y="148" width="10" height="15" fill="#ef4444" />
                        <text x="415" y="215" fill="#ef4444" fontSize="9" fontFamily="monospace">Sweep Wick Tip</text>
                        <line x1="460" y1="125" x2="460" y2="170" stroke="#10b981" strokeWidth="2" />
                        <rect x="455" y="130" width="10" height="30" fill="#10b981" />
                        <circle cx="460" cy="130" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                        <text x="475" y="125" fill="#10b981" fontSize="10" fontFamily="monospace" fontWeight="bold">3. Reclaim Close (ENTRY!)</text>
                        <rect x="500" y="130" width="160" height="75" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="2 2" rx="4" />
                        <text x="510" y="170" fill="#f87171" fontSize="10" fontFamily="monospace">SL Box: Below Sweep Tip</text>
                        <rect x="500" y="60" width="160" height="70" fill="#10b981" fillOpacity="0.25" stroke="#10b981" strokeWidth="1.5" rx="4" />
                        <text x="510" y="95" fill="#34d399" fontSize="10" fontFamily="monospace">TP1 (1.5R) / TP2 (3.0R)</text>
                        <path d="M 465 130 Q 550 90 640 65" fill="none" stroke="#10b981" strokeWidth="3" />
                      </g>
                    )}

                    {visualModel === 'choch' && (
                      <g>
                        <path d="M 190 145 Q 230 260 280 270" fill="none" stroke="#ef4444" strokeWidth="2.5" />
                        <rect x="220" y="280" width="125" height="18" fill="#450a0a" rx="4" />
                        <text x="226" y="293" fill="#f87171" fontSize="9" fontFamily="monospace">1. Move Away &gt;= 1.5 ATR</text>
                        <path d="M 280 270 Q 340 240 380 145" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="2 2" />
                        <text x="350" y="135" fill="#f59e0b" fontSize="9" fontFamily="monospace">2. Touch POC</text>
                        <circle cx="410" cy="135" r="4" fill="#f59e0b" />
                        <text x="390" y="120" fill="#a1a1aa" fontSize="9" fontFamily="monospace">Touch Extreme (19,865)</text>
                        <line x1="410" y1="180" x2="490" y2="180" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3 3" />
                        <text x="430" y="175" fill="#f43f5e" fontSize="9" fontFamily="monospace">Fractal Low (CHoCH)</text>
                        <line x1="460" y1="210" x2="570" y2="210" stroke="#ec4899" strokeWidth="1.5" strokeDasharray="3 3" />
                        <text x="490" y="205" fill="#ec4899" fontSize="9" fontFamily="monospace">Fractal Low (BOS)</text>
                        <line x1="530" y1="195" x2="530" y2="225" stroke="#ef4444" strokeWidth="2" />
                        <rect x="525" y="200" width="10" height="20" fill="#ef4444" />
                        <circle cx="530" cy="220" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                        <text x="545" y="225" fill="#ef4444" fontSize="10" fontFamily="monospace" fontWeight="bold">BOS Close (SHORT ENTRY)</text>
                        <rect x="560" y="220" width="150" height="85" fill="#10b981" fillOpacity="0.25" stroke="#10b981" strokeWidth="1.5" rx="4" />
                        <text x="570" y="260" fill="#34d399" fontSize="10" fontFamily="monospace">TP Box: Targets VAL</text>
                        <rect x="560" y="135" width="150" height="85" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="2 2" rx="4" />
                        <text x="570" y="175" fill="#f87171" fontSize="10" fontFamily="monospace">SL: Beyond Touch Extreme</text>
                      </g>
                    )}

                    {visualModel === 'inverse' && (
                      <g>
                        <path d="M 210 110 L 320 220" stroke="#ef4444" strokeWidth="3" />
                        <rect x="250" y="150" width="140" height="20" fill="#450a0a" rx="4" />
                        <text x="256" y="164" fill="#f87171" fontSize="9" fontFamily="monospace">Slices through (Level Flipped)</text>
                        <circle cx="340" cy="225" r="4" fill="#ef4444" />
                        <text x="310" y="245" fill="#a1a1aa" fontSize="9" fontFamily="monospace">N Closes Below VAL</text>
                        <path d="M 340 225 Q 400 270 440 210 Q 470 170 500 148" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="3 3" />
                        <text x="430" y="135" fill="#f59e0b" fontSize="10" fontFamily="monospace" fontWeight="bold">Retest From Below</text>
                        <line x1="510" y1="140" x2="510" y2="180" stroke="#ef4444" strokeWidth="2" />
                        <rect x="505" y="150" width="10" height="25" fill="#ef4444" />
                        <circle cx="510" cy="175" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                        <text x="525" y="175" fill="#ef4444" fontSize="10" fontFamily="monospace" fontWeight="bold">SHORT INV Entry</text>
                        <rect x="560" y="175" width="150" height="90" fill="#10b981" fillOpacity="0.25" stroke="#10b981" strokeWidth="1.5" rx="4" />
                        <text x="570" y="220" fill="#34d399" fontSize="10" fontFamily="monospace">TP1 (1.5R) / TP2 (3.0R)</text>
                        <rect x="560" y="130" width="150" height="45" fill="#ef4444" fillOpacity="0.25" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="2 2" rx="4" />
                        <text x="570" y="155" fill="#f87171" fontSize="10" fontFamily="monospace">SL: Beyond Retest Extreme</text>
                      </g>
                    )}
                  </svg>
                </div>
              </div>

              {/* FRVP Explainer Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2 mb-2 text-amber-500 font-semibold text-xs uppercase">
                    <span className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center text-xs">1</span>
                    Completed Session Level
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Every completed trading day calculates its Point of Control (POC) and Value Area (VAH/VAL). Active levels are kept up to N sessions until tested.
                  </p>
                </div>
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2 mb-2 text-indigo-500 font-semibold text-xs uppercase">
                    <span className="w-5 h-5 rounded-full bg-indigo-500/10 flex items-center justify-center text-xs">2</span>
                    Move Away &amp; First Return
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Price must first expand at least <strong>1.5x ATR</strong> away from the POC. This ensures energy builds before price returns for its maiden retest.
                  </p>
                </div>
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/60 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2 mb-2 text-emerald-500 font-semibold text-xs uppercase">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center text-xs">3</span>
                    Trigger &amp; Risk Box
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Enter immediately on the <strong>reclaim candle close</strong> or <strong>Williams 5-bar BOS</strong>. Pine Script automatically draws green/red risk boxes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2 (IDM): INTERACTIVE VISUAL DIAGRAM + REFERENCE SCREENSHOT */}
          {activeTab === 'visualizer' && isIdm && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIdmVisualMode('short_idm')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    idmVisualMode === 'short_idm'
                      ? 'bg-cyan-500 text-zinc-950 border-cyan-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  📉 Short IDM (BTCUSD 1H Model)
                </button>
                <button
                  onClick={() => setIdmVisualMode('long_idm')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    idmVisualMode === 'long_idm'
                      ? 'bg-cyan-500 text-zinc-950 border-cyan-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  📈 Long IDM (Sell-Side Liquidity Raid)
                </button>
                <button
                  onClick={() => setIdmVisualMode('reference')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    idmVisualMode === 'reference'
                      ? 'bg-cyan-500 text-zinc-950 border-cyan-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
                  }`}
                >
                  🖼️ MarkitTick Chart &amp; Settings Reference
                </button>
              </div>

              {idmVisualMode === 'reference' ? (
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <span className="font-mono text-xs font-bold text-cyan-400">
                      CRYPTO:BTCUSD • 60 — Inducement Engine Liquidity Targets [MarkitTick]
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">Reference Chart Snapshot</span>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-zinc-800">
                    <img
                      src="/assets/aistudio/image_cf5b2a13.png"
                      alt="Inducement Engine Liquidity Targets [MarkitTick] BTCUSD 1H Settings and HUD"
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Main SVG Diagram */}
                  <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 sm:p-5 overflow-hidden relative shadow-inner">
                    <div className="flex items-center justify-between mb-3 border-b border-zinc-800 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
                        <span className="font-mono text-xs font-bold text-zinc-300 uppercase">
                          {idmVisualMode === 'short_idm'
                            ? 'Short IDM + 3-Tier Void Targets (BTCUSD 1H)'
                            : 'Long IDM + Sell-Side Sweep Visualizer'}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-zinc-500">Swing 5 • ATR 14</span>
                    </div>

                    <div className="w-full h-72 sm:h-80 relative flex items-center justify-center">
                      <svg className="w-full h-full" viewBox="0 0 600 320" fill="none">
                        <line x1="20" y1="60" x2="580" y2="60" stroke="#27272a" strokeDasharray="3 3" />
                        <line x1="20" y1="120" x2="580" y2="120" stroke="#27272a" strokeDasharray="3 3" />
                        <line x1="20" y1="180" x2="580" y2="180" stroke="#27272a" strokeDasharray="3 3" />
                        <line x1="20" y1="240" x2="580" y2="240" stroke="#27272a" strokeDasharray="3 3" />
                        <line x1="20" y1="290" x2="580" y2="290" stroke="#27272a" strokeDasharray="3 3" />

                        {idmVisualMode === 'short_idm' ? (
                          <g>
                            {/* ATR Adaptive SL Line */}
                            <line x1="280" y1="55" x2="570" y2="55" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 3" />
                            <text x="445" y="48" fill="#f87171" fontSize="10" fontFamily="monospace" fontWeight="bold">SL (1x ATR) 61,334.25</text>

                            {/* IDM High Pool */}
                            <line x1="90" y1="95" x2="290" y2="95" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />
                            <text x="95" y="88" fill="#fbbf24" fontSize="9" fontFamily="monospace">IDM Liquidity Pool (Swing 5)</text>

                            {/* Entry Line */}
                            <line x1="280" y1="115" x2="570" y2="115" stroke="#f97316" strokeWidth="2" />
                            <text x="445" y="108" fill="#fb923c" fontSize="10" fontFamily="monospace" fontWeight="bold">Entry 60,647.21</text>

                            {/* TP1 */}
                            <line x1="280" y1="170" x2="570" y2="170" stroke="#22d3ee" strokeWidth="1.5" />
                            <text x="445" y="164" fill="#22d3ee" fontSize="10" fontFamily="monospace">TP1 (1.0R) 59,960.17</text>

                            {/* TP2 Void Ext 1 */}
                            <line x1="280" y1="225" x2="570" y2="225" stroke="#3b82f6" strokeWidth="1.5" />
                            <text x="445" y="219" fill="#60a5fa" fontSize="10" fontFamily="monospace">TP2 Void 1 (2R) 59,273.14</text>

                            {/* TP3 Void Ext 2 */}
                            <line x1="280" y1="280" x2="570" y2="280" stroke="#6366f1" strokeWidth="1.5" />
                            <text x="445" y="274" fill="#818cf8" fontSize="10" fontFamily="monospace">TP3 Void 2 (3R) 58,586.10</text>

                            {/* Price Action Path */}
                            <path d="M 40 160 L 110 95 L 170 155 L 220 75 L 280 115 L 350 185 L 405 235" fill="none" stroke="#e4e4e7" strokeWidth="2.5" />
                            {/* 1H BOS Label */}
                            <rect x="135" y="160" width="52" height="16" fill="#083344" stroke="#22d3ee" rx="3" />
                            <text x="142" y="171" fill="#22d3ee" fontSize="9" fontFamily="monospace">1H BOS</text>

                            {/* Sweep Peak */}
                            <circle cx="220" cy="75" r="4" fill="#fbbf24" />
                            <text x="195" y="65" fill="#fbbf24" fontSize="9" fontFamily="monospace">IDM Sweep</text>

                            {/* 1H CHoCH + Short IDM Trigger */}
                            <circle cx="280" cy="115" r="5" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
                            <rect x="200" y="118" width="66" height="16" fill="#450a0a" stroke="#ef4444" rx="3" />
                            <text x="207" y="129" fill="#f87171" fontSize="9" fontFamily="monospace">1H CHoCH</text>
                          </g>
                        ) : (
                          <g>
                            {/* ATR Adaptive SL Line */}
                            <line x1="280" y1="275" x2="570" y2="275" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 3" />
                            <text x="440" y="290" fill="#f87171" fontSize="10" fontFamily="monospace" fontWeight="bold">SL (1x ATR Adaptive)</text>

                            {/* IDM Low Pool */}
                            <line x1="90" y1="230" x2="290" y2="230" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 3" />
                            <text x="95" y="245" fill="#fbbf24" fontSize="9" fontFamily="monospace">Sell-Side IDM Pool (Swing 5)</text>

                            {/* Entry Line */}
                            <line x1="280" y1="210" x2="570" y2="210" stroke="#f97316" strokeWidth="2" />
                            <text x="440" y="203" fill="#fb923c" fontSize="10" fontFamily="monospace" fontWeight="bold">Long IDM Entry</text>

                            {/* TP1, TP2, TP3 */}
                            <line x1="280" y1="155" x2="570" y2="155" stroke="#22d3ee" strokeWidth="1.5" />
                            <text x="440" y="149" fill="#22d3ee" fontSize="10" fontFamily="monospace">TP1 (1.0R)</text>

                            <line x1="280" y1="100" x2="570" y2="100" stroke="#3b82f6" strokeWidth="1.5" />
                            <text x="440" y="94" fill="#60a5fa" fontSize="10" fontFamily="monospace">TP2 Void Ext 1 (2.0R)</text>

                            <line x1="280" y1="50" x2="570" y2="50" stroke="#6366f1" strokeWidth="1.5" />
                            <text x="440" y="44" fill="#818cf8" fontSize="10" fontFamily="monospace">TP3 Void Ext 2 (3.0R)</text>

                            {/* Price Action */}
                            <path d="M 40 160 L 110 230 L 170 175 L 220 250 L 280 210 L 350 140 L 415 95" fill="none" stroke="#e4e4e7" strokeWidth="2.5" />
                            <circle cx="220" cy="250" r="4" fill="#fbbf24" />
                            <text x="195" y="264" fill="#fbbf24" fontSize="9" fontFamily="monospace">IDM Sweep</text>
                            <circle cx="280" cy="210" r="5" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.5" />
                            <rect x="200" y="190" width="66" height="16" fill="#083344" stroke="#22d3ee" rx="3" />
                            <text x="207" y="201" fill="#22d3ee" fontSize="9" fontFamily="monospace">1H CHoCH</text>
                          </g>
                        )}
                      </svg>
                    </div>
                  </div>

                  {/* Replica MarkitTick HUD Panel */}
                  <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 font-mono text-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 border-b border-zinc-800 pb-2 mb-3">
                        <span>CRYPTO:BTCUSD • 60</span>
                        <span className="text-cyan-400">MarkitTick HUD</span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Bias</span>
                          <span className={idmVisualMode === 'long_idm' ? 'text-cyan-400 font-bold' : 'text-red-400 font-bold'}>
                            {idmVisualMode === 'long_idm' ? 'Bullish' : 'Bearish'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Signal</span>
                          <span className={idmVisualMode === 'long_idm' ? 'text-cyan-400 font-bold' : 'text-red-400 font-bold'}>
                            {idmVisualMode === 'long_idm' ? 'Long IDM' : 'Short IDM'}
                          </span>
                        </div>
                        <div className="h-px bg-zinc-800 my-1" />
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Entry</span>
                          <span className="text-amber-400 font-bold">{idmVisualMode === 'long_idm' ? '1.0542' : '60647.21'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">TP1 (1R)</span>
                          <span className="text-cyan-400">{idmVisualMode === 'long_idm' ? '1.0566' : '59960.17'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">TP2 Void 1 (2R)</span>
                          <span className="text-blue-400">{idmVisualMode === 'long_idm' ? '1.0590' : '59273.14'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">TP3 Void 2 (3R)</span>
                          <span className="text-indigo-400">{idmVisualMode === 'long_idm' ? '1.0614' : '58586.10'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">SL (1x ATR)</span>
                          <span className="text-red-400 font-bold">{idmVisualMode === 'long_idm' ? '1.0518' : '61334.25'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800 space-y-1.5 text-[11px]">
                      <div className="flex justify-between text-zinc-400">
                        <span>Pool Age</span>
                        <span className="text-blue-300">28 Bars / 43 Bars</span>
                      </div>
                      <div className="flex justify-between text-zinc-400">
                        <span>IDM Memory</span>
                        <span className="text-red-400 font-bold">50 Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: STRATEGY RULES & LOGIC */}
          {activeTab === 'rules' && !isIdm && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    1. Levels &amp; Multi-Session Memory
                  </h4>
                  <ul className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 list-disc pl-4">
                    <li>Every completed session (daily bar) generates a Volume Profile node.</li>
                    <li>The Point of Control (POC), Value Area High (VAH), and Value Area Low (VAL) are drawn along the session’s range.</li>
                    <li>Levels remain <strong>ACTIVE</strong> on the chart for up to <strong>N sessions</strong> (default: 5) until price retests them.</li>
                    <li>Untouched &ldquo;Naked POCs&rdquo; act as institutional magnets across subsequent sessions.</li>
                  </ul>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" />
                    2. Entry Sequence On A Level
                  </h4>
                  <ol className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 list-decimal pl-4">
                    <li><strong>Move Away:</strong> Price moves away &ge; <code className="text-indigo-400">minAway x ATR</code> (default 1.5x).</li>
                    <li><strong>Maiden Return:</strong> Price comes back to the POC (first touch from that side).</li>
                    <li><strong>Visible Bounce:</strong> Price departs the touch extreme by &ge; <code className="text-indigo-400">minBounce x ATR</code> without pushing deep through the POC.</li>
                    <li><strong>Direction Rule:</strong> Came down from above &rarr; <span className="text-emerald-500 font-semibold">LONG</span>. Came up from below &rarr; <span className="text-red-500 font-semibold">SHORT</span>.</li>
                  </ol>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    3. Sweep &amp; Reclaim Model (v6 Fast Trigger)
                  </h4>
                  <ul className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 list-disc pl-4">
                    <li>Fires <strong>1 to 3 candles</strong> after the POC touch without waiting for multi-bar fractals.</li>
                    <li>Enter on the first candle that <strong>CLOSES back through the level</strong> with strong momentum.</li>
                    <li>Stop Loss is placed just beyond the sweep tip (extreme since touch) + tick buffer.</li>
                    <li>Provides higher Risk-to-Reward and prevents chasing delayed breakouts.</li>
                  </ul>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-red-500 flex items-center gap-2">
                    <RotateCcw className="w-4 h-4" />
                    4. Inverse Trade (v7 FLIP &amp; INV Tag)
                  </h4>
                  <ul className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 list-disc pl-4">
                    <li>A level flips when price <strong>breaks through</strong> with <code className="text-red-400">N consecutive closes</code> beyond the zone.</li>
                    <li>Price moves away on the other side, then later returns to backtest the broken POC.</li>
                    <li>Enter in the <strong>opposite direction</strong>: Broke down &rarr; returned up &rarr; <span className="text-red-500 font-semibold">SHORT INV</span>.</li>
                    <li>Trades are automatically tagged &ldquo;Long INV&rdquo; and &ldquo;Short INV&rdquo; on the chart and in the strategy tester.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rules' && isIdm && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* IDM CORE Settings */}
                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-cyan-500 flex items-center gap-2">
                    <Crosshair className="w-4 h-4" />
                    IDM CORE Parameters (MarkitTick)
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-400">Swing Length</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">5</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-400">ATR Length</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">14</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-600 dark:text-zinc-400">Max IDM Memory</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">50 Active Pools</span>
                    </div>
                  </div>
                </div>

                {/* ENTRY & RISK Settings */}
                <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    ENTRY &amp; RISK Parameters
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500">ATR-Adaptive SL</span>
                      <span className="font-mono font-bold text-emerald-500">ON</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500">ATR SL Mult</span>
                      <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">1</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500">TP1 R:R</span>
                      <span className="font-mono font-bold text-cyan-500">1.0R</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <span className="text-zinc-500">TP2 Void Ext 1</span>
                      <span className="font-mono font-bold text-blue-500">2.0R</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 col-span-2">
                      <span className="text-zinc-500">TP3 Void Ext 2</span>
                      <span className="font-mono font-bold text-indigo-500">3.0R (Full Void Runner)</span>
                    </div>
                  </div>
                </div>

                {/* Execution Workflow */}
                <div className="md:col-span-2 bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 space-y-3">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" />
                    Inducement Engine Execution Sequence
                  </h4>
                  <ol className="text-xs space-y-2 text-zinc-600 dark:text-zinc-300 list-decimal pl-4">
                    <li><strong>IDM Pool Mapping:</strong> Every 5-bar swing high/low is stored up to 50 active inducement pools in memory.</li>
                    <li><strong>Inducement Sweep:</strong> Price probes beyond an active IDM swing high (in Bearish bias) or low (in Bullish bias) to trigger trapped retail stops.</li>
                    <li><strong>BOS / CHoCH Confirmation:</strong> Wait for the <code>1H CHoCH</code> or <code>1H BOS</code> close back in the dominant trend direction before activating <strong>Short IDM</strong> or <strong>Long IDM</strong>.</li>
                    <li><strong>ATR-Adaptive Risk &amp; Void Targets:</strong> Stop Loss adapts to 1x ATR(14) volatility while targets scale systematically across TP1 (1R), TP2 Void Ext 1 (2R), and TP3 Void Ext 2 (3R).</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PINE SCRIPT V6 CODE */}
          {activeTab === 'pinescript' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {isIdm ? 'Inducement Engine [MarkitTick] — Pine Script v6' : 'FRVP POC Bounce v7.1 — Pine Script v6'}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Ready to paste into TradingView Pine Editor (v6 compatible)
                  </p>
                </div>
                <button
                  onClick={handleCopyPine}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-950 shadow-sm transition-colors cursor-pointer ${
                    isIdm ? 'bg-cyan-500 hover:bg-cyan-600' : 'bg-amber-500 hover:bg-amber-600'
                  }`}
                >
                  {copiedPine ? <Check className="w-3.5 h-3.5 text-zinc-950" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPine ? 'Copied Code!' : 'Copy Script'}</span>
                </button>
              </div>

              <div className="bg-zinc-950 rounded-xl border border-zinc-800 p-4 font-mono text-xs text-zinc-300 overflow-x-auto max-h-[420px] scrollbar-thin">
                <pre>{currentPineCode}</pre>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-b-2xl">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>
              {isIdm
                ? 'MarkitTick IDM Core (Swing 5 / ATR 14) • 3-Tier Void Targets • Multi-Asset Ready'
                : 'Pine Script v6 Syntax Checked • Auto Risk-Box Calculations • Multi-Asset Compatible'}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs sm:text-sm font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors flex-1 sm:flex-none cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => handleApplyTemplate(selectedTemplate)}
              className={`px-5 py-2 text-xs sm:text-sm font-semibold text-zinc-950 rounded-lg shadow-sm transition-colors flex-1 sm:flex-none flex items-center justify-center gap-1.5 cursor-pointer ${
                isIdm ? 'bg-cyan-500 hover:bg-cyan-600' : 'bg-amber-500 hover:bg-amber-600'
              }`}
            >
              <span>Apply &amp; Journal Setup</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
