import React, { useState, useEffect } from 'react';
import { goalService } from '../services/goalService';
import GoalCard from '../components/goals/GoalCard';
import GoalForm from '../components/goals/GoalForm';
import AddFundsForm from '../components/goals/AddFundsForm';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/common/Button';
import { Plus, Target, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isFundModalOpen, setIsFundModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [fundingGoal, setFundingGoal] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const res = await goalService.getAll();
      if (res.data?.data) {
        setGoals(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to load savings goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleSaveGoal = async (formData) => {
    try {
      setSubmitting(true);
      if (editingGoal) {
        await goalService.update(editingGoal._id, formData);
        toast.success('Goal updated successfully');
      } else {
        await goalService.create(formData);
        toast.success('Goal created successfully');
      }
      setIsGoalModalOpen(false);
      setEditingGoal(null);
      fetchGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddFunds = async (formData) => {
    if (!fundingGoal) return;
    try {
      setSubmitting(true);
      await goalService.addFunds(fundingGoal._id, formData.amount);
      toast.success('Funds deposited into savings vault successfully!');
      setIsFundModalOpen(false);
      setFundingGoal(null);
      fetchGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add funds');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteGoal = async () => {
    if (!deletingId) return;
    try {
      setIsDeleting(true);
      await goalService.delete(deletingId);
      toast.success('Goal deleted');
      setDeletingId(null);
      fetchGoals();
    } catch (err) {
      toast.error('Failed to delete goal');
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
              Wealth Accumulation
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {goals.length} Active Targets
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
            Savings Goals
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Set and track milestone objectives for capital reserves, emergency cushions, or acquisitions.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingGoal(null);
            setIsGoalModalOpen(true);
          }}
          icon={Plus}
        >
          New Savings Goal
        </Button>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card-3d animate-pulse h-48 bg-cream-200/50 dark:bg-navy-750/50" />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <div className="card-3d text-center py-16">
          <div className="w-14 h-14 bg-brand-500/10 text-brand-500 rounded-3xl flex items-center justify-center mx-auto mb-3">
            <Target className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold font-display text-slate-900 dark:text-cream-50">
            No active targets established
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-6">
            Create your first milestone (e.g. Emergency Fund, New Hardware, Real Estate) and watch your progress unfold.
          </p>
          <Button
            onClick={() => {
              setEditingGoal(null);
              setIsGoalModalOpen(true);
            }}
            icon={Plus}
          >
            Create First Milestone
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((g) => (
            <GoalCard
              key={g._id}
              goal={g}
              onEdit={(goal) => {
                setEditingGoal(goal);
                setIsGoalModalOpen(true);
              }}
              onDelete={(id) => setDeletingId(id)}
              onAddFunds={(goal) => {
                setFundingGoal(goal);
                setIsFundModalOpen(true);
              }}
            />
          ))}
        </div>
      )}

      {/* Goal Form Modal */}
      <Modal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setEditingGoal(null);
        }}
        title={editingGoal ? 'Edit Savings Goal' : 'Create New Savings Goal'}
      >
        <GoalForm
          initialData={editingGoal}
          onSubmit={handleSaveGoal}
          onCancel={() => {
            setIsGoalModalOpen(false);
            setEditingGoal(null);
          }}
          loading={submitting}
        />
      </Modal>

      {/* Add Funds Modal */}
      <Modal
        isOpen={isFundModalOpen}
        onClose={() => {
          setIsFundModalOpen(false);
          setFundingGoal(null);
        }}
        title="Deposit Money into Savings Goal"
      >
        <AddFundsForm
          goal={fundingGoal}
          onSubmit={handleAddFunds}
          onCancel={() => {
            setIsFundModalOpen(false);
            setFundingGoal(null);
          }}
          loading={submitting}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteGoal}
        title="Delete Savings Goal"
        message="Are you sure you want to delete this target? Existing progress statistics will be removed."
        confirmText="Confirm Delete"
        confirmVariant="danger"
        loading={isDeleting}
      />
    </div>
  );
}
