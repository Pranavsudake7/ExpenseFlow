import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { transactionService } from '../services/transactionService';
import { accountService } from '../services/accountService';
import { categoryService } from '../services/categoryService';
import TransactionList from '../components/transactions/TransactionList';
import TransactionForm from '../components/transactions/TransactionForm';
import TransactionFilters from '../components/transactions/TransactionFilters';
import Pagination from '../components/common/Pagination';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/common/Button';
import {
  Plus,
  Download,
  Sparkles,
  ArrowDownLeft,
  ArrowUpRight,
  Scale,
  Receipt,
  Layers,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency, downloadBlob, getLocalDateString } from '../utils/helpers';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTransactions: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    account: '',
    startDate: '',
    endDate: '',
    search: '',
    page: 1,
    limit: 10,
  });

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [accRes, catRes] = await Promise.all([
          accountService.getAll(),
          categoryService.getAll(),
        ]);
        if (accRes.data?.data) setAccounts(accRes.data.data);
        if (catRes.data?.data) setCategories(catRes.data.data);
      } catch (err) {
        console.error('Error loading metadata:', err);
      }
    };
    loadMetadata();
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const cleanParams = Object.entries(filters).reduce((acc, [key, val]) => {
        if (val !== '' && val !== null && val !== undefined) {
          acc[key] = val;
        }
        return acc;
      }, {});

      const res = await transactionService.getAll(cleanParams);
      if (res.data?.data) {
        setTransactions(res.data.data);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      page: 1,
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  const handleSaveTransaction = async (formData) => {
    try {
      setSubmitting(true);
      if (editingTransaction) {
        await transactionService.update(editingTransaction._id, formData);
        toast.success('Transaction updated');
      } else {
        await transactionService.create(formData);
        toast.success('Transaction added');
      }
      setIsFormModalOpen(false);
      setEditingTransaction(null);
      fetchTransactions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      await transactionService.delete(deletingId);
      toast.success('Transaction removed');
      setDeletingId(null);
      fetchTransactions();
    } catch (err) {
      toast.error('Failed to delete transaction');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      // Clean and pass active filters (excluding pagination) so exact filtered ledger is exported
      const activeFilterParams = Object.entries(filters).reduce((acc, [key, val]) => {
        if (val !== '' && val !== null && val !== undefined && key !== 'page' && key !== 'limit') {
          acc[key] = val;
        }
        return acc;
      }, {});

      const res = await transactionService.exportCsv(activeFilterParams);
      const filename = `expenseflow-ledger-${getLocalDateString()}.csv`;
      downloadBlob(res.data, filename);
      toast.success('Transactions exported to CSV');
    } catch (err) {
      console.error('CSV Export Error:', err);
      toast.error('Failed to export transactions');
    } finally {
      setExporting(false);
    }
  };

  // Decorative Ledger Overview Aggregations
  const { totalIncome, totalExpense, incomeCount, expenseCount, netSpread } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    let iCount = 0;
    let eCount = 0;
    transactions.forEach((t) => {
      if (t.type === 'income') {
        inc += t.amount || 0;
        iCount += 1;
      } else {
        exp += t.amount || 0;
        eCount += 1;
      }
    });
    return {
      totalIncome: inc,
      totalExpense: exp,
      incomeCount: iCount,
      expenseCount: eCount,
      netSpread: inc - exp,
    };
  }, [transactions]);

  return (
    <div className="space-y-6 pb-12">
      {/* ============================================================== */}
      {/* 1. Header with Title & Action Controls                         */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400 font-bold flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Financial Ledger</span>
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {pagination.totalTransactions} Verified Entries
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
            Transactions Stream
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time multi-account financial activity, categorization, and audit log.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Button
            onClick={handleExportCSV}
            disabled={exporting || transactions.length === 0}
            variant="secondary"
            icon={Download}
          >
            {exporting ? 'Exporting...' : 'Export CSV'}
          </Button>

          <Button
            onClick={() => {
              setEditingTransaction(null);
              setIsFormModalOpen(true);
            }}
            icon={Plus}
            className="shadow-pill-orange hover:shadow-glow-orange-lg"
          >
            Add Transaction
          </Button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. Decorative Ledger Summary Strip (Tasteful, Non-Intrusive)   */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1: Total Credits (Inflow) */}
        <div className="card-3d p-4 flex items-center gap-3.5 bg-gradient-to-br from-white via-cream-50/50 to-white dark:from-navy-850 dark:via-navy-900 dark:to-navy-850 border border-emerald-500/20 shadow-sm">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <ArrowDownLeft className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Credits Inflow
            </span>
            <span className="text-lg sm:text-xl font-extrabold font-display text-emerald-600 dark:text-emerald-400 tracking-tight block truncate">
              +{formatCurrency(totalIncome)}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block">
              {incomeCount} credit{incomeCount === 1 ? '' : 's'} on page
            </span>
          </div>
        </div>

        {/* Metric 2: Total Debits (Outflow) */}
        <div className="card-3d p-4 flex items-center gap-3.5 bg-gradient-to-br from-white via-cream-50/50 to-white dark:from-navy-850 dark:via-navy-900 dark:to-navy-850 border border-rose-500/20 shadow-sm">
          <div className="w-11 h-11 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Debits Outflow
            </span>
            <span className="text-lg sm:text-xl font-extrabold font-display text-rose-600 dark:text-rose-400 tracking-tight block truncate">
              -{formatCurrency(totalExpense)}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block">
              {expenseCount} debit{expenseCount === 1 ? '' : 's'} on page
            </span>
          </div>
        </div>

        {/* Metric 3: Net Cashflow Spread */}
        <div className="card-3d p-4 flex items-center gap-3.5 bg-gradient-to-br from-white via-cream-50/50 to-white dark:from-navy-850 dark:via-navy-900 dark:to-navy-850 border border-brand-500/20 shadow-sm">
          <div className="w-11 h-11 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
              Net Stream Spread
            </span>
            <span
              className={`text-lg sm:text-xl font-extrabold font-display tracking-tight block truncate ${
                netSpread >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {netSpread >= 0 ? '+' : ''}{formatCurrency(netSpread)}
            </span>
            <span className="text-[11px] text-slate-400 font-mono block">
              {transactions.length} active rows shown
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. Decorative Filter Bar                                       */}
      {/* ============================================================== */}
      <TransactionFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        accounts={accounts}
        categories={categories}
      />

      {/* ============================================================== */}
      {/* 4. Transactions Ledger Table / Cards                           */}
      {/* ============================================================== */}
      <TransactionList
        transactions={transactions}
        loading={loading}
        onEdit={(t) => {
          setEditingTransaction(t);
          setIsFormModalOpen(true);
        }}
        onDelete={(id) => setDeletingId(id)}
      />

      {/* ============================================================== */}
      {/* 5. Pagination                                                  */}
      {/* ============================================================== */}
      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
        />
      )}

      {/* ============================================================== */}
      {/* 6. Create / Edit Modal                                         */}
      {/* ============================================================== */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingTransaction(null);
        }}
        title={editingTransaction ? 'Edit Transaction' : 'Record Transaction'}
      >
        <TransactionForm
          initialData={editingTransaction}
          accounts={accounts}
          customCategories={categories}
          onSubmit={handleSaveTransaction}
          onCancel={() => {
            setIsFormModalOpen(false);
            setEditingTransaction(null);
          }}
          loading={submitting}
        />
      </Modal>

      {/* ============================================================== */}
      {/* 7. Delete Confirmation Dialog                                  */}
      {/* ============================================================== */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteTransaction}
        title="Delete Transaction"
        message="Are you sure you want to permanently delete this transaction? This will automatically recalculate your associated account balance."
        confirmText="Confirm Delete"
        confirmVariant="danger"
        loading={isDeleting}
      />
    </div>
  );
}
