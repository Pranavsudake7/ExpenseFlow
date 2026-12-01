import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Sparkles } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-cream-100 dark:bg-navy-900 flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="relative max-w-md w-full">
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-brand-500/20 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 card-3d p-10 sm:p-12 border-brand-500/30">
          <span className="glass-pill border-brand-500/30 text-brand-500 inline-flex items-center gap-1.5 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>404 Disconnected</span>
          </span>

          <h1 className="text-7xl sm:text-8xl font-black font-display tracking-tight text-gradient-orange leading-none mb-3">
            404
          </h1>

          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-cream-50 mb-2">
            Route Coordinates Not Found
          </h2>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
            The ledger view or resource you requested does not exist or has been relocated to another workspace.
          </p>

          <Link to="/">
            <Button icon={Home} size="lg" className="w-full">
              Return to Command Center
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
