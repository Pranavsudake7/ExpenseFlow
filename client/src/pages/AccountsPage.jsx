import React, { useState, useEffect } from 'react';
import { accountService } from '../services/accountService';
import AccountCard from '../components/accounts/AccountCard';
import AccountForm from '../components/accounts/AccountForm';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/common/Button';
import { Plus, Wallet, Sparkles, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency } from '../utils/helpers';

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await accountService.getAll();
      if (res.data?.data) {
        setAccounts(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);

  const handleSaveAccount = async (formData) => {
    try {
      setSubmitting(true);
      if (editingAccount) {
        await accountService.update(editingAccount._id, formData);
        toast.success('Account updated successfully');
      } else {
        await accountService.create(formData);
        toast.success('Account created successfully');
      }
      setIsModalOpen(false);
      setEditingAccount(null);
      fetchAccounts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      await accountService.delete(deletingId);
      toast.success('Account deleted successfully');
      setDeletingId(null);
      fetchAccounts();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          'Cannot delete account with existing transactions. Please delete or reassign them first.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400">
              Asset Architecture
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {accounts.length} Active Accounts
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
            Accounts & Wallets
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Multi-repository asset balances, bank connections, cash pools, and credit limits.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingAccount(null);
            setIsModalOpen(true);
          }}
          icon={Plus}
        >
          Add Account
        </Button>
      </div>

      {/* Combined Balance 3D Showcase Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-navy-900 via-navy-850 to-navy-900 text-white p-6 sm:p-8 border border-brand-500/30 shadow-3d-dark">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/15 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-brand-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-brand-400" />
              <span>Consolidated Liquidity</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-white drop-shadow-sm">
              {formatCurrency(totalBalance)}
            </h2>
            <p className="text-slate-400 text-xs mt-2">
              Aggregate balance synchronized across {accounts.length} active financial endpoints
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="glass-pill border-brand-500/30 text-brand-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Isolated Balances</span>
            </div>
          </div>
        </div>
      </div>

      {/* Accounts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-3d animate-pulse h-44 bg-cream-200/50 dark:bg-navy-750/50" />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <div className="card-3d text-center py-16">
          <div className="w-14 h-14 bg-brand-500/10 text-brand-500 rounded-3xl flex items-center justify-center mx-auto mb-3">
            <Wallet className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold font-display text-slate-900 dark:text-cream-50">
            No accounts configured
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            Add your primary bank account, credit card, or cash wallet to begin categorizing transactions.
          </p>
          <Button
            onClick={() => {
              setEditingAccount(null);
              setIsModalOpen(true);
            }}
            icon={Plus}
          >
            Create First Account
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((acc) => (
            <AccountCard
              key={acc._id}
              account={acc}
              onEdit={(account) => {
                setEditingAccount(account);
                setIsModalOpen(true);
              }}
              onDelete={(id) => setDeletingId(id)}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAccount(null);
        }}
        title={editingAccount ? 'Edit Account' : 'Add New Account'}
      >
        <AccountForm
          initialData={editingAccount}
          onSubmit={handleSaveAccount}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingAccount(null);
          }}
          loading={submitting}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="Are you sure you want to delete this account? Accounts that contain existing transactions cannot be removed directly."
        confirmText="Delete Account"
        confirmVariant="danger"
        loading={isDeleting}
      />
    </div>
  );
}
