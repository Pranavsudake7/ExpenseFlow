import { Link } from 'react-router-dom';
import { Wallet, Landmark, CreditCard, PiggyBank, Banknote, TrendingUp, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

const ACCOUNT_TYPE_CONFIG = {
  bank: { icon: Landmark, color: 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20', label: 'Bank Account' },
  bank_account: { icon: Landmark, color: 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20', label: 'Bank Account' },
  cash: { icon: Banknote, color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20', label: 'Cash Reserve' },
  credit_card: { icon: CreditCard, color: 'bg-brand-orange/15 text-brand-orange border-brand-orange/25', label: 'Credit Line' },
  savings: { icon: PiggyBank, color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20', label: 'Savings Vault' },
  investment: { icon: TrendingUp, color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20', label: 'Investment Portfolio' },
  wallet: { icon: Wallet, color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20', label: 'Digital Wallet' },
  other: { icon: Wallet, color: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20', label: 'Other Account' },
};

const getAccountConfig = (type) => {
  return ACCOUNT_TYPE_CONFIG[type] || ACCOUNT_TYPE_CONFIG.other;
};

const AccountOverview = ({ accounts = [] }) => {
  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);

  if (!accounts.length) {
    return (
      <div className="card-3d p-6">
        <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50 mb-1">
          Account Architecture
        </h3>
        <p className="text-xs text-slate-400 mb-4">Liquidity across repositories</p>
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-cream-200 dark:bg-navy-750 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Wallet className="w-6 h-6" />
          </div>
          <p className="text-xs text-slate-400">No accounts registered</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card-3d p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
            Account Architecture
          </h3>
          <p className="text-xs text-slate-400">Active balances & reserves</p>
        </div>
        <Link
          to="/accounts"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300"
        >
          Manage
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Aggregate Balance Mini Card */}
      <div className="rounded-2xl p-4 mb-4 bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 dark:from-navy-800 dark:via-navy-750 dark:to-navy-800 text-white border border-brand-500/25 shadow-glow-orange flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-brand-300 font-semibold block">
            Net Account Liquidity
          </span>
          <div className="text-xl font-extrabold font-display tracking-tight text-white mt-0.5">
            {formatCurrency(totalBalance)}
          </div>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-white font-bold text-[10px]">
            {accounts.length} Connected
          </span>
        </div>
      </div>

      {/* Account List */}
      <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
        {accounts.map((account) => {
          const config = getAccountConfig(account.type);
          const Icon = config.icon;

          return (
            <div
              key={account._id}
              className="flex items-center justify-between p-3 rounded-xl bg-white/70 dark:bg-navy-800/80 border border-cream-200 dark:border-navy-700/60 hover:border-brand-500/30 transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${config.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold font-display text-slate-900 dark:text-cream-50 truncate">
                    {account.name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">{config.label}</p>
                </div>
              </div>

              <p
                className={`text-xs font-extrabold font-display shrink-0 pl-2 ${
                  account.balance >= 0 ? 'text-slate-900 dark:text-cream-50' : 'text-rose-600'
                }`}
              >
                {formatCurrency(account.balance || 0)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AccountOverview;
