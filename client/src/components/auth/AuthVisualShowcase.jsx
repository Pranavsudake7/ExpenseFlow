import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  TrendingUp,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  Bot,
  Zap,
  Wifi,
  Wallet,
  PiggyBank,
} from 'lucide-react';

export default function AuthVisualShowcase({ title, subtitle }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 to 1
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hidden lg:flex lg:w-1/2 relative bg-navy-900 text-cream-50 overflow-hidden flex-col justify-between p-10 xl:p-14 border-r border-navy-750 select-none"
    >
      {/* ============================================================== */}
      {/* 1. Ambient Background Glow Orbs (Subtle Parallax)              */}
      {/* ============================================================== */}
      <div
        style={{
          transform: `translate(${mousePos.x * -25}px, ${mousePos.y * -25}px)`,
          transition: 'transform 0.4s ease-out',
        }}
        className="absolute top-[-8%] right-[-10%] w-[550px] h-[550px] rounded-full bg-brand-500/18 blur-[130px] pointer-events-none"
      />
      <div
        style={{
          transform: `translate(${mousePos.x * 20}px, ${mousePos.y * 20}px)`,
          transition: 'transform 0.4s ease-out',
        }}
        className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-orange/14 blur-[120px] pointer-events-none"
      />

      {/* Decorative Grid Mesh Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-60" />

      {/* ============================================================== */}
      {/* 2. Top Navigation Bar                                         */}
      {/* ============================================================== */}
      <div className="relative z-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-400 flex items-center justify-center text-white shadow-pill-orange">
            <TrendingUp className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <span className="font-display font-extrabold text-2xl tracking-tight text-cream-50">
              Expense<span className="text-brand-500">Flow</span>
            </span>
            <div className="text-[10px] tracking-widest uppercase font-semibold text-brand-300">
              Next-Gen Financial OS
            </div>
          </div>
        </div>

        <div className="glass-pill flex items-center gap-2 border-brand-500/30 text-brand-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-mono text-[11px]">FlowAI &amp; 3D Engine Active</span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. Main Animatic Stage: Floating 3D Command Canvas             */}
      {/* ============================================================== */}
      <div className="relative z-10 my-auto py-8 perspective-container">
        <div className="relative mx-auto max-w-lg w-full min-h-[360px] flex items-center justify-center">

          {/* SATELLITE 1: Animated 3D Budget Guardrail & Health Ring */}
          <div
            style={{
              transform: `translate(${mousePos.x * -18}px, ${mousePos.y * -16}px) rotate(-4deg)`,
              transition: 'transform 0.25s ease-out',
            }}
            className="absolute -top-8 -left-4 xl:-left-8 z-30 w-64 rounded-2xl p-4 bg-navy-850/95 backdrop-blur-xl border border-brand-500/30 shadow-3d-dark overflow-hidden group"
          >
            {/* Holographic Sweep */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-500/15 to-transparent animate-sheen-sweep pointer-events-none" />

            <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-navy-700/80 relative z-10">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-brand-400 font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-brand-400 animate-pulse" />
                <span>Budget Guardrail</span>
              </div>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[9px] font-bold border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>On Track</span>
              </span>
            </div>

            <div className="space-y-2 relative z-10">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-cream-50">Food &amp; Dining Cap</div>
                  <div className="text-sm font-extrabold font-display text-white mt-0.5">
                    ₹ 13,000 <span className="text-[11px] font-normal text-slate-400">/ ₹15k</span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full border-2 border-brand-500 flex items-center justify-center text-[10px] font-mono font-bold text-brand-300 bg-brand-500/10">
                  86%
                </div>
              </div>
              {/* Animated Shimmer Progress Capsule */}
              <div className="w-full h-2 rounded-full bg-navy-950 overflow-hidden p-0.5">
                <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-amber-400 to-brand-500 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-sheen-sweep" />
                </div>
              </div>
            </div>
          </div>

          {/* SATELLITE 2: Floating Monthly Surplus Pill (Top Right) */}
          <div
            style={{
              transform: `translate(${mousePos.x * 14}px, ${mousePos.y * -12}px) rotate(3deg)`,
              transition: 'transform 0.25s ease-out',
            }}
            className="absolute -top-10 -right-2 xl:-right-6 z-30 glass-card px-4 py-3 border-brand-500/30 flex items-center gap-3 shadow-glow-orange bg-navy-850/90"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Monthly Surplus
              </div>
              <div className="text-sm font-extrabold text-emerald-400 font-display">
                +₹ 45,200 <span className="text-xs font-semibold">(31%)</span>
              </div>
            </div>
          </div>

          {/* CENTERPIECE: 3D Titanium Reserve Card */}
          <div
            style={{
              transform: `perspective(1200px) rotateX(${mousePos.y * -10}deg) rotateY(${mousePos.x * 12}deg)`,
              transition: 'transform 0.15s ease-out',
            }}
            className="relative z-10 w-full max-w-sm rounded-3xl p-7 bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-400 shadow-3d-dark border border-brand-300/40 text-white cursor-pointer group overflow-hidden"
          >
            {/* Continuous Holographic Sheen Sweep */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-sheen-sweep pointer-events-none" />

            {/* Card Header Bar: EMV Chip + Contactless + Live Pill */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                {/* Golden Metallic Chip */}
                <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-600 border border-amber-300/60 shadow-inner flex flex-col justify-around p-1">
                  <div className="w-full h-[1px] bg-amber-900/30" />
                  <div className="w-full h-[1px] bg-amber-900/30" />
                  <div className="w-full h-[1px] bg-amber-900/30" />
                </div>
                {/* Contactless Waves */}
                <Wifi className="w-5 h-5 text-brand-100 rotate-90 opacity-80" />
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/25 text-emerald-300 text-[9px] font-mono font-bold tracking-wider uppercase border border-emerald-400/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Titanium Reserve
                </span>
                <span className="block text-[11px] font-bold text-white drop-shadow-sm mt-0.5">
                  ExpenseFlow Premium
                </span>
              </div>
            </div>

            {/* Balance Display */}
            <div className="mb-4">
              <span className="text-[10px] uppercase tracking-wider text-brand-100 font-semibold block">
                Net Available Liquidity
              </span>
              <div className="text-3xl font-extrabold font-display tracking-tight text-white drop-shadow-sm">
                ₹ 2,56,500<span className="text-base font-normal text-brand-100">.00</span>
              </div>
            </div>

            {/* Masked Card Number */}
            <div className="flex items-center gap-3 text-brand-100 font-mono tracking-widest text-xs sm:text-sm mb-4 opacity-90">
              <span>••••</span>
              <span>••••</span>
              <span>••••</span>
              <span className="text-white font-bold">8842</span>
            </div>

            {/* Bottom Authorized Holder */}
            <div className="flex justify-between items-end text-xs text-brand-100">
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-brand-200">
                  Authorized Holder
                </span>
                <span className="font-bold text-white tracking-wide uppercase block font-display">
                  PRANAV SUDAKE
                </span>
              </div>
              <div className="text-right font-mono text-[10px] text-brand-200">
                <span className="block text-[8px] uppercase">EXP</span>
                <span className="font-bold text-white">12/29</span>
              </div>
            </div>
          </div>

          {/* SATELLITE 3: Expensify-Inspired Concierge AI Chat Bubble */}
          <div
            style={{
              transform: `translate(${mousePos.x * 16}px, ${mousePos.y * 18}px) rotate(2deg)`,
              transition: 'transform 0.25s ease-out',
            }}
            className="absolute -bottom-10 -right-2 xl:-right-6 z-30 w-72 rounded-2xl p-4 bg-navy-850/95 backdrop-blur-xl border border-navy-700/80 shadow-3d-dark"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-500 to-amber-500 text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cream-100">Concierge AI</span>
                  <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online
                  </span>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-navy-900/90 border border-navy-750 text-xs text-slate-300 leading-relaxed font-sans mb-2">
              Dinner with client approved 🚀 Logged under <span className="font-bold text-amber-300">Food</span> and debited from Cash Reserve.
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>0 human touch required</span>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-typing-1" />
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-typing-2" />
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-typing-3" />
              </div>
            </div>
          </div>

          {/* SATELLITE 4: Smart Savings & Wealth Growth Pill (Bottom Left) */}
          <motion.div
            animate={{ y: [-5, 6, -5] }}
            transition={{ repeat: Infinity, duration: 5.2, ease: 'easeInOut' }}
            className="absolute -bottom-8 -left-4 xl:-left-8 z-30 px-3.5 py-2.5 rounded-2xl bg-navy-850/95 backdrop-blur-xl border border-brand-500/30 shadow-3d-dark flex items-center gap-3"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF7417] to-[#F4511E] text-white flex items-center justify-center shadow-sm">
              <PiggyBank className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-mono font-bold text-brand-300 uppercase tracking-wider">
                Savings Goal
              </div>
              <div className="text-xs font-bold text-cream-50">
                Emergency Vault • <span className="text-emerald-400">On Track</span>
              </div>
            </div>
          </motion.div>

          {/* Floating 3D Wallet Accent */}
          <motion.div
            animate={{ y: [6, -8, 6], rotate: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
            className="absolute top-1/2 -left-10 z-20 w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300/20 to-[#FF7417]/20 backdrop-blur-md border border-amber-300/30 flex items-center justify-center text-amber-300 shadow-lg"
          >
            <Wallet className="w-5 h-5" />
          </motion.div>

        </div>

        {/* ============================================================== */}
        {/* 4. Core Tagline & Expensify Philosophy Headline                */}
        {/* ============================================================== */}
        <div className="mt-14 text-center max-w-md mx-auto relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/10 text-brand-400 text-xs font-bold uppercase tracking-wider border border-brand-500/25 mb-3">
            <Zap className="w-3.5 h-3.5" />
            <span>Autonomous Financial Engine</span>
          </div>

          <h2 className="text-3xl xl:text-4xl font-extrabold font-display tracking-tight text-cream-50 leading-tight">
            {title || (
              <>
                You weren't born to <br />
                <span className="text-gradient-orange">do manual expenses.</span>
              </>
            )}
          </h2>

          <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
            {subtitle ||
              'Experience zero-touch finance. Conversational FlowAI Voice Copilot, 3D Category Analytics, dynamic multi-account liquidity, and real-time ledger intelligence in one unified workspace.'}
          </p>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. Footer Feature Security Strip                               */}
      {/* ============================================================== */}
      <div className="relative z-20 pt-5 border-t border-navy-800/80 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-400" />
          <span className="font-medium">Bank-Grade 256-Bit TLS</span>
        </div>
        <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px]">
          <span>₹ INR Native</span>
          <span>•</span>
          <span>Zero Telemetry</span>
          <span>•</span>
          <span>JWT Protected</span>
        </div>
      </div>
    </div>
  );
}
