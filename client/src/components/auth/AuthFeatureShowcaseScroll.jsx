import React, { useState } from 'react';
import {
  Bot,
  Zap,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Mic,
  Coins,
  Wallet,
  Building,
  Layers,
  Check,
  ChevronUp,
  TrendingUp,
  PieChart,
  Download,
} from 'lucide-react';

// Reusable 3D Interactive Tilt Stage for eye-catchy perspective depth
function TiltStage3D({ children, className = '' }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -10, y: x * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.18s ease-out',
      }}
      className={`preserve-3d ${className}`}
    >
      {children}
    </div>
  );
}

const MARQUEE_ITEMS = [
  { icon: PieChart, text: '3D Category Breakdown Matrix', color: 'text-brand-500' },
  { icon: Bot, text: 'FlowAI Voice & Chat Copilot', color: 'text-amber-500' },
  { icon: ShieldCheck, text: 'Real-Time 6-Digit Email OTP', color: 'text-emerald-500' },
  { icon: TrendingUp, text: '3D Titanium Liquidity Vault', color: 'text-brand-500' },
  { icon: Download, text: '1-Click Filtered CSV Export', color: 'text-amber-500' },
  { icon: Coins, text: '100% Native ₹ INR Ledger', color: 'text-brand-500' },
];

export default function AuthFeatureShowcaseScroll({ onFillDemo, onScrollToTop }) {
  const scrollToHero = () => {
    if (onScrollToTop) {
      onScrollToTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-cream-50 dark:bg-navy-950 text-slate-900 dark:text-cream-50 border-t border-cream-200/80 dark:border-navy-800 transition-colors duration-300 overflow-x-hidden">
      {/* ============================================================== */}
      {/* 1. Infinite Kinetic Marquee Ticker (Expensify Style)           */}
      {/* ============================================================== */}
      <section className="py-5 bg-cream-100/90 dark:bg-navy-900/95 border-b border-cream-200/70 dark:border-navy-800 relative overflow-hidden">
        <div className="animate-marquee flex items-center gap-6 sm:gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/85 dark:bg-navy-850/90 border border-cream-200/80 dark:border-navy-750 shadow-sm whitespace-nowrap"
              >
                <Icon className={`w-4 h-4 ${item.color} shrink-0`} />
                <span className="text-xs font-extrabold font-display tracking-wide text-slate-800 dark:text-cream-100">
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================== */}
      {/* 2. Interactive 3D Feature Tour                                 */}
      {/* ============================================================== */}
      <section className="py-14 sm:py-24 max-w-7xl mx-auto px-5 sm:px-12 space-y-20 sm:space-y-28">

        {/* FEATURE 1: 3D Spending Intelligence & Budget Health Gauge */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
              <PieChart className="w-3.5 h-3.5 animate-pulse" />
              <span>3D Analytics &amp; Guardrails</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-900 dark:text-cream-50 leading-tight">
              Visual clarity. <br />
              <span className="text-gradient-orange">Built in 3D depth.</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              Track every rupee across Food, Health, Bills, and Shopping with an interactive 3D Category Breakdown Matrix and live Budget Health Gauges. Catch overspending early with pulsing status beacons before your monthly surplus takes a hit.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-navy-850 border border-cream-200/80 dark:border-navy-750 shadow-3d-subtle hover:-translate-y-0.5 transition-transform">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Interactive 3D Donut &amp; Category Velocity Matrix
                </span>
              </div>
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white dark:bg-navy-850 border border-cream-200/80 dark:border-navy-750 shadow-3d-subtle hover:-translate-y-0.5 transition-transform">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  1-Click Smart 50/30/20 Budget Guardrails
                </span>
              </div>
            </div>
          </div>

          {/* 3D Animated Category Matrix & Radial Ring Visual */}
          <div className="lg:col-span-6 flex justify-center relative">
            <div className="absolute inset-0 bg-brand-500/15 dark:bg-brand-500/20 rounded-full blur-[90px] pointer-events-none" />

            <TiltStage3D className="w-full max-w-md relative z-10 animate-float-gentle">
              <div className="relative w-full rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-white via-cream-50 to-white dark:from-navy-850 dark:via-navy-900 dark:to-navy-850 border border-brand-500/30 shadow-3d-elevated dark:shadow-3d-dark overflow-hidden group">
                {/* Continuous Holographic Sweep */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-500/10 to-transparent animate-sheen-sweep pointer-events-none" />

                {/* Top Header */}
                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-cream-200 dark:border-navy-750 relative z-10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white flex items-center justify-center font-bold shadow-pill-orange shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold font-display text-slate-900 dark:text-cream-50 block truncate">
                        3D CATEGORY TELEMETRY
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap block">
                        December 2026 • Live
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold border border-emerald-500/30 whitespace-nowrap shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    <span>Disciplined</span>
                  </span>
                </div>

                {/* Animated 3D Depth Bars */}
                <div className="space-y-3.5 p-3.5 sm:p-4 rounded-2xl bg-cream-100/70 dark:bg-navy-900/90 border border-cream-200/80 dark:border-navy-750 backdrop-blur-sm relative z-10">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-700 dark:text-cream-100">Food &amp; Dining</span>
                      <span className="text-brand-600 dark:text-brand-400 font-mono">₹13,000 (61.9%)</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-cream-200 dark:bg-navy-950 overflow-hidden p-0.5">
                      <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-amber-400 to-brand-500 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-sheen-sweep" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-700 dark:text-cream-100">Health &amp; Medical</span>
                      <span className="text-rose-500 font-mono">₹6,000 (28.6%)</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-cream-200 dark:bg-navy-950 overflow-hidden p-0.5">
                      <div className="h-full w-[29%] rounded-full bg-gradient-to-r from-rose-400 to-pink-500 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-sheen-sweep" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-700 dark:text-cream-100">Bills &amp; Utilities</span>
                      <span className="text-blue-500 font-mono">₹2,000 (9.5%)</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-cream-200 dark:bg-navy-950 overflow-hidden p-0.5">
                      <div className="h-full w-[12%] rounded-full bg-gradient-to-r from-blue-400 to-cyan-500 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-sheen-sweep" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Footer */}
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs text-slate-400 font-mono relative z-10">
                  <span>Filtered CSV Audit Ready</span>
                  <span className="text-emerald-500 font-bold">Total Outflow: ₹21,000</span>
                </div>
              </div>
            </TiltStage3D>
          </div>
        </div>

        {/* FEATURE 2: Chat-First Concierge AI & Voice Command (3D Dark Stage) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* 3D Animated Copilot Visual */}
          <div className="lg:col-span-6 order-2 lg:order-1 flex justify-center relative">
            <div className="absolute inset-0 bg-amber-500/15 dark:bg-brand-500/20 rounded-full blur-[90px] pointer-events-none" />

            <TiltStage3D className="w-full max-w-md relative z-10 animate-float-gentle">
              <div className="w-full rounded-3xl p-5 sm:p-6 bg-navy-900 text-cream-50 border border-brand-500/30 shadow-3d-dark relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent animate-sheen-sweep pointer-events-none" />

                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-navy-750 relative z-10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-amber-500 text-white flex items-center justify-center shadow-pill-orange shrink-0">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-cream-50 block truncate">ExpenseFlow Copilot</span>
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                        <span>Gemini 2.0 Live</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-800 text-brand-300 text-[10px] font-mono border border-navy-700 whitespace-nowrap shrink-0">
                    <Mic className="w-3 h-3 text-brand-400 animate-pulse shrink-0" />
                    <span>Voice Ready</span>
                  </div>
                </div>

                {/* Chat Conversation Thread */}
                <div className="space-y-3.5 mb-4 font-sans text-xs relative z-10">
                  <div className="flex justify-end">
                    <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-gradient-to-r from-brand-500 to-brand-600 text-white font-medium shadow-pill-orange">
                      &quot;Hey, how much did I spend on food this month? And can I afford dinner tonight?&quot;
                    </div>
                  </div>

                  <div className="flex justify-start">
                    <div className="max-w-[90%] px-3.5 py-3 rounded-2xl rounded-tl-sm bg-navy-800/95 border border-navy-700 text-slate-200 space-y-1.5 shadow-lg">
                      <p>
                        You&apos;ve spent <span className="font-bold text-white">₹13,000.00</span> on Food (Saloni ₹3k + Manish ₹10k).
                      </p>
                      <p className="text-emerald-400 font-medium">
                        ✓ ₹2,000 left under your ₹15k budget + ₹2.56L liquid reserves. Completely safe! 🍽️
                      </p>
                    </div>
                  </div>
                </div>

                {/* Live Typing Status Bar */}
                <div className="flex items-center justify-between pt-2.5 border-t border-navy-750/80 text-[10px] font-mono text-slate-400 relative z-10">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-lg bg-navy-800 text-slate-300">50-30-20 Rule</span>
                    <span className="px-2 py-0.5 rounded-lg bg-navy-800 text-slate-300">80C Tax</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-typing-1" />
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-typing-2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-typing-3" />
                  </div>
                </div>
              </div>
            </TiltStage3D>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
              <Bot className="w-3.5 h-3.5" />
              <span>Expensify-Style Chat First</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-900 dark:text-cream-50 leading-tight">
              Talk to your finances. <br />
              <span className="text-gradient-orange">In plain English. Or voice.</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              No clicking through 15 nested menus just to find what you spent on chai or flights. 
              Ask your Copilot questions, speak hands-free with auto-transcription, or command it to log instant transactions. It knows your liquid reserves down to the last rupee.
            </p>

            <ul className="space-y-2.5 pt-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Hands-free voice assistant with auto-submit on sentence finish</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Deep financial advisory: 50-30-20 framework, SIPs &amp; emergency funds</span>
              </li>
            </ul>
          </div>
        </div>

        {/* FEATURE 3: 3D Liquidity & Multi-Account Synchronization */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-600 dark:text-brand-400 text-xs font-bold uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5" />
              <span>Unified Account Reserves</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-900 dark:text-cream-50 leading-tight">
              One central view. <br />
              <span className="text-gradient-orange">For every rupee you own.</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              Stop guessing how much cash you actually have available to deploy. ExpenseFlow unites bank salary accounts, high-yield emergency deposits, physical cash, and mobile UPI wallets into a living 3D Titanium vault.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="px-3 py-1 rounded-full bg-cream-200 dark:bg-navy-800 text-xs font-bold font-mono text-slate-700 dark:text-cream-100">
                Bank: ₹2,35,000
              </span>
              <span className="px-3 py-1 rounded-full bg-cream-200 dark:bg-navy-800 text-xs font-bold font-mono text-slate-700 dark:text-cream-100">
                Cash &amp; UPI: ₹21,500
              </span>
              <span className="px-3 py-1 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-400 text-xs font-bold font-mono border border-brand-500/25">
                Live Vault: ₹2,56,500
              </span>
            </div>
          </div>

          {/* 3D Animated 2x2 Account Grid */}
          <div className="lg:col-span-6 flex justify-center relative">
            <div className="absolute inset-0 bg-brand-500/10 rounded-full blur-[80px] pointer-events-none" />

            <TiltStage3D className="w-full max-w-md relative z-10">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full">
                <div className="p-4 rounded-2xl bg-white dark:bg-navy-850 border border-cream-200/90 dark:border-navy-750 shadow-3d-subtle hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300">
                  <div className="flex justify-between items-start mb-2">
                    <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Building className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Bank</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-cream-50 truncate">HDFC Salary</div>
                  <div className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-cream-50 mt-1">₹ 85,000</div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-navy-850 border border-cream-200/90 dark:border-navy-750 shadow-3d-subtle hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300">
                  <div className="flex justify-between items-start mb-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Savings</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-cream-50 truncate">ICICI Emergency</div>
                  <div className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-cream-50 mt-1">₹ 1,50,000</div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-navy-850 border border-cream-200/90 dark:border-navy-750 shadow-3d-subtle hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300">
                  <div className="flex justify-between items-start mb-2">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Cash</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-cream-50 truncate">Cash Reserve</div>
                  <div className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-cream-50 mt-1">₹ 14,000</div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-navy-850 border border-cream-200/90 dark:border-navy-750 shadow-3d-subtle hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300">
                  <div className="flex justify-between items-start mb-2">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                      <Zap className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Instant</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-cream-50 truncate">Paytm / UPI</div>
                  <div className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-cream-50 mt-1">₹ 7,500</div>
                </div>
              </div>
            </TiltStage3D>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. Traditional Spreadsheets vs ExpenseFlow Comparison Table    */}
        {/* ============================================================== */}
        <div className="rounded-3xl p-6 sm:p-12 bg-white dark:bg-navy-900 border border-cream-200/90 dark:border-navy-800 shadow-3d-elevated relative overflow-hidden">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400 text-xs uppercase tracking-wider font-bold">
              The Reality Check
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-slate-900 dark:text-cream-50 mt-2">
              Why modern leaders replace spreadsheets with ExpenseFlow
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
              Manual Excel sheets cost the average professional 6 hours per month in lost formulas, forgotten entries, and missing balances.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm min-w-[540px]">
              <thead>
                <tr className="border-b border-cream-200 dark:border-navy-750 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-4">Financial Workflow</th>
                  <th className="py-4 px-4 text-slate-400">Traditional Sheets</th>
                  <th className="py-4 px-4 text-brand-600 dark:text-brand-400 font-bold bg-brand-500/5 dark:bg-brand-500/10 rounded-t-xl">
                    ExpenseFlow System
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100 dark:divide-navy-800">
                <tr>
                  <td className="py-4 px-4 font-bold text-slate-900 dark:text-cream-100">Spending Analytics</td>
                  <td className="py-4 px-4 text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>Static pie charts built manually</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-emerald-600 dark:text-emerald-400 bg-brand-500/5 dark:bg-brand-500/10">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      3D Category Matrix &amp; live cash flow
                    </span>
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-4 font-bold text-slate-900 dark:text-cream-100">Transaction Inquiries</td>
                  <td className="py-4 px-4 text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>Scrolling through hundreds of cell rows</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-emerald-600 dark:text-emerald-400 bg-brand-500/5 dark:bg-brand-500/10">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      Conversational FlowAI voice &amp; text chat
                    </span>
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-4 font-bold text-slate-900 dark:text-cream-100">Multi-Account Balances</td>
                  <td className="py-4 px-4 text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>Fragile SUM formulas that break on edits</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-emerald-600 dark:text-emerald-400 bg-brand-500/5 dark:bg-brand-500/10">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      Real-time ledger with 3D Titanium vault
                    </span>
                  </td>
                </tr>

                <tr>
                  <td className="py-4 px-4 font-bold text-slate-900 dark:text-cream-100">Budget Overrun Protection</td>
                  <td className="py-4 px-4 text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>Discovered only when bank alerts you</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-emerald-600 dark:text-emerald-400 bg-brand-500/5 dark:bg-brand-500/10 rounded-b-xl">
                    <span className="flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      Dynamic pulsing beacons &amp; radial gauges
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. Bottom Sticky Call-To-Action Anchor                         */}
      {/* ============================================================== */}
      <section className="py-16 bg-gradient-to-b from-cream-100 to-white dark:from-navy-900 dark:to-navy-950 border-t border-cream-200/80 dark:border-navy-800 text-center px-6">
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-400 text-white shadow-pill-orange flex items-center justify-center mx-auto animate-float-gentle">
            <Sparkles className="w-7 h-7" />
          </div>

          <h3 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-900 dark:text-cream-50 leading-tight">
            Ready to never do manual expenses again?
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-300">
            Join the automated era of personal and organizational financial intelligence.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={scrollToHero}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-pill-orange hover:shadow-glow-orange-lg active:scale-95 transition-all"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={scrollToHero}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-cream-200/80 dark:bg-navy-800 hover:bg-cream-300 dark:hover:bg-navy-750 text-slate-800 dark:text-cream-100 text-sm font-bold border border-cream-300/80 dark:border-navy-700 transition-all"
            >
              <ChevronUp className="w-4 h-4" />
              <span>Back to Top</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
