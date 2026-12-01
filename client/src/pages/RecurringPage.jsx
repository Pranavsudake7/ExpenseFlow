import React, { useState, useEffect } from 'react';
import { recurringService } from '../services/recurringService';
import { accountService } from '../services/accountService';
import RecurringCard from '../components/recurring/RecurringCard';
import RecurringForm from '../components/recurring/RecurringForm';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/common/Button';
import { Plus, RefreshCw, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RecurringPage() {
  const [recurringList, setRecurringList] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [recRes, accRes] = await Promise.all([
        recurringService.getAll(),
        accountService.getAll(),
      ]);
      if (recRes.data?.data) setRecurringList(recRes.data.data);
      if (accRes.data?.data) setAccounts(accRes.data.data);
    } catch (err) {
      toast.error('Failed to load recurring transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveRecurring = async (formData) => {
    try {
      setSubmitting(true);
      if (editingRecurring) {
        await recurringService.update(editingRecurring._id, formData);
        toast.success('Recurring transaction updated');
      } else {
        await recurringService.create(formData);
        toast.success('Recurring transaction created');
      }
      setIsModalOpen(false);
      setEditingRecurring(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecurring = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      await recurringService.delete(deletingId);
      toast.success('Recurring transaction removed');
      setDeletingId(null);
      fetchData();
    } catch (err) {
      toast.error('Failed to delete');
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
            <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
              Cron Engine Active
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {recurringList.length} Scheduled Flows
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
            Recurring Obligations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Automate recurring subscriptions, monthly rent, utilities, and scheduled payroll inflows.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingRecurring(null);
            setIsModalOpen(true);
          }}
          icon={Plus}
        >
          Add Recurring Schedule
        </Button>
      </div>

      {/* Recurring Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-3d animate-pulse h-48 bg-cream-200/50 dark:bg-navy-750/50" />
          ))}
        </div>
      ) : recurringList.length === 0 ? (
        <div className="card-3d text-center py-16">
          <div className="w-14 h-14 bg-brand-500/10 text-brand-500 rounded-3xl flex items-center justify-center mx-auto mb-3">
            <RefreshCw className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold font-display text-slate-900 dark:text-cream-50">
            No recurring schedules found
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            Configure automated entries to eliminate manual repetitive inputs for rent, streaming, or salary credits.
          </p>
          <Button
            onClick={() => {
              setEditingRecurring(null);
              setIsModalOpen(true);
            }}
            icon={Plus}
          >
            Create First Recurring Schedule
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recurringList.map((item) => (
            <RecurringCard
              key={item._id}
              recurring={item}
              onEdit={(r) => {
                setEditingRecurring(r);
                setIsModalOpen(true);
              }}
              onDelete={(id) => setDeletingId(id)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingRecurring(null);
        }}
        title={editingRecurring ? 'Edit Recurring Schedule' : 'New Recurring Schedule'}
      >
        <RecurringForm
          initialData={editingRecurring}
          accounts={accounts}
          onSubmit={handleSaveRecurring}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingRecurring(null);
          }}
          loading={submitting}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteRecurring}
        title="Delete Recurring Schedule"
        message="Are you sure you want to delete this recurring rule? Future occurrences will no longer be generated automatically."
        confirmText="Confirm Delete"
        confirmVariant="danger"
        loading={isDeleting}
      />
    </div>
  );
}
