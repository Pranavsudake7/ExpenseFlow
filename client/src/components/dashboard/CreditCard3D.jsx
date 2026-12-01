import React, { useState } from 'react';
import { Wifi, Sparkles, ShieldCheck, Activity, Eye, EyeOff } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export default function CreditCard3D({
  balance = 0,
  userName = 'Pranav Sudake',
  accountNumber = '8842',
  accountsCount = 1,
  bankLiquidity = null,
  cashLiquidity = null,
  loading = false,
}) {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [showBreakdown, setShowBreakdown] = useState(false);

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 12;
    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div className="perspective-container select-none">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
          transition: 'transform 0.15s ease-out',
        }}
        className="relative w-full max-w-sm sm:max-w-md min-h-[208px] h-auto sm:h-56 rounded-3xl p-5 sm:p-7 bg-gradient-to-tr from-brand-600 via-brand-500 to-brand-400 text-white shadow-glow-orange-lg border border-brand-300/40 preserve-3d cursor-pointer group overflow-hidden"
      >
        {/* Holographic Sheen overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

        {/* Ambient Top bar: Chip + Contactless + Brand */}
        <div className="flex justify-between items-start mb-4 sm:mb-5">
          <div className="flex items-center gap-3">
            {/* Metallic Chip */}
            <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-600 border border-amber-300/60 shadow-inner flex flex-col justify-around p-1">
              <div className="w-full h-[1px] bg-amber-900/30" />
              <div className="w-full h-[1px] bg-amber-900/30" />
              <div className="w-full h-[1px] bg-amber-900/30" />
            </div>
            {/* Contactless Wave */}
            <Wifi className="w-5 h-5 text-brand-100 rotate-90 opacity-80" />
          </div>

          <div className="text-right flex flex-col items-end">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/25 text-emerald-300 text-[9px] font-mono font-bold tracking-wider uppercase border border-emerald-400/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Reserve
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-bold text-white drop-shadow-sm">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Titanium Vault</span>
            </div>
          </div>
        </div>

        {/* Live Balance Display */}
        <div className="mb-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-brand-100 font-semibold flex items-center gap-1.5">
              Net Available Liquidity
            </span>
            {bankLiquidity !== null && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowBreakdown((prev) => !prev);
                }}
                className="text-[10px] text-brand-100/80 hover:text-white flex items-center gap-1 underline underline-offset-2 transition-colors"
              >
                {showBreakdown ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {showBreakdown ? 'Hide Split' : 'View Split'}
              </button>
            )}
          </div>

          {showBreakdown && bankLiquidity !== null ? (
            <div className="flex items-center gap-3 pt-1 text-xs">
              <div>
                <span className="block text-[8px] uppercase text-brand-200">Bank Liquidity</span>
                <span className="font-bold text-white">{formatCurrency(bankLiquidity)}</span>
              </div>
              <div className="w-[1px] h-6 bg-brand-300/40" />
              <div>
                <span className="block text-[8px] uppercase text-brand-200">Cash / Wallets</span>
                <span className="font-bold text-white">{formatCurrency(cashLiquidity || 0)}</span>
              </div>
            </div>
          ) : loading ? (
            <div className="h-8 w-44 bg-white/25 rounded-lg animate-pulse my-1" />
          ) : (
            <div className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white drop-shadow-sm">
              {formatCurrency(balance)}
            </div>
          )}
        </div>

        {/* Masked Card / Account Number */}
        <div className="flex items-center gap-3 text-brand-100 font-mono tracking-widest text-xs sm:text-sm mb-3 opacity-90">
          <span>••••</span>
          <span>••••</span>
          <span>••••</span>
          <span className="text-white font-bold">{accountNumber}</span>
        </div>

        {/* Bottom Metadata */}
        <div className="flex justify-between items-end text-xs text-brand-100">
          <div>
            <span className="block text-[9px] uppercase tracking-wider text-brand-200">Authorized Holder</span>
            <span className="font-bold text-white tracking-wide uppercase truncate max-w-[150px] block font-display">
              {userName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-200" />
            <div className="text-right font-mono text-[10px] text-brand-200">
              <span className="block text-[8px] uppercase">EXP</span>
              <span className="font-bold text-white">12/29</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
