import React, { useState } from 'react';
import { Pencil, Trash2, Wallet, Landmark, CreditCard, PiggyBank, Banknote, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const ACCOUNT_TYPE_CONFIG = {
  bank: { icon: Landmark, color: 'from-brand-500 to-brand-600 text-white', label: 'Bank Account' },
  bank_account: { icon: Landmark, color: 'from-brand-500 to-brand-600 text-white', label: 'Bank Account' },
  cash: { icon: Banknote, color: 'from-emerald-500 to-teal-600 text-white', label: 'Cash Reserve' },
  credit_card: { icon: CreditCard, color: 'from-rose-500 to-orange-500 text-white', label: 'Credit Card' },
  savings: { icon: PiggyBank, color: 'from-amber-500 to-amber-600 text-white', label: 'Savings Vault' },
  investment: { icon: TrendingUp, color: 'from-cyan-500 to-blue-600 text-white', label: 'Investment Portfolio' },
  wallet: { icon: Wallet, color: 'from-indigo-500 to-purple-600 text-white', label: 'Digital Wallet' },
  other: { icon: Wallet, color: 'from-slate-500 to-slate-600 text-white', label: 'Other Account' },
};

const getAccountConfig = (type) => {
  return ACCOUNT_TYPE_CONFIG[type] || ACCOUNT_TYPE_CONFIG.other;
};

const AccountCard = ({ account, onEdit, onDelete }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const config = getAccountConfig(account.type);
  const Icon = config.icon;
  const isPositive = (account.balance || 0) >= 0;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -6, y: x * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.16s ease-out, box-shadow 0.25s ease',
      }}
      className="card-interactive p-5 sm:p-6 relative overflow-hidden group"
    >
      {/* Holographic Sheen on Hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />
      {/* Ambient background glow on hover */}
      <div className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-brand-500/5 group-hover:bg-brand-500/15 blur-2xl transition-all pointer-events-none" />

      <div className="flex items-start justify-between gap-2 relative z-10">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${config.color} flex items-center justify-center shadow-sm shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}>
            <Icon className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50 leading-tight truncate">
              {account.name}
            </h3>
            <span className="glass-pill border-cream-300/60 dark:border-navy-700 text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider mt-1.5 inline-block">
              {config.label}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onEdit(account)}
            className="p-2 text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 rounded-xl transition-colors"
            title="Edit"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(account._id)}
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Description */}
      {account.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 line-clamp-2 relative z-10">
          {account.description}
        </p>
      )}

      {/* Balance Footer */}
      <div className="mt-5 pt-4 border-t border-cream-200/60 dark:border-navy-750/60 flex items-center justify-between gap-2 relative z-10">
        <span className="text-[11px] uppercase font-semibold tracking-wider text-slate-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Balance</span>
        </span>
        <span
          className={`text-lg sm:text-xl font-extrabold font-display tracking-tight ${
            isPositive ? 'text-slate-900 dark:text-cream-50' : 'text-rose-600'
          }`}
        >
          {formatCurrency(account.balance || 0)}
        </span>
      </div>
    </div>
  );
};

export default AccountCard;
