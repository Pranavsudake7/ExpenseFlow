import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { categoryService } from '../services/categoryService';
import Button from '../components/common/Button';
import { Moon, Sun, Tag, Plus, Trash2, User, Shield, Sparkles, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState('expense');
  const [loadingCats, setLoadingCats] = useState(false);
  const [addingCat, setAddingCat] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoadingCats(true);
      const res = await categoryService.getAll();
      if (res.data?.data) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoadingCats(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      setAddingCat(true);
      await categoryService.create({
        name: newCatName.trim(),
        type: newCatType,
      });
      toast.success('Custom category added');
      setNewCatName('');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category');
    } finally {
      setAddingCat(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await categoryService.delete(id);
      toast.success('Category removed');
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete standard category or category currently in use');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="glass-pill border-brand-500/30 text-brand-600 dark:text-brand-400">
            System & Identity
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-cream-50 tracking-tight">
          System Preferences
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Profile authorization, locale currency configuration, and customized financial classification tags.
        </p>
      </div>

      {/* Profile Section */}
      <div className="card-3d p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
            <User className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
              Profile & Authorization
            </h2>
            <p className="text-xs text-slate-400">Active identity and credentials</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="label">Full Name</label>
            <input
              type="text"
              readOnly
              value={user?.name || ''}
              className="input bg-cream-100/70 dark:bg-navy-800/60 cursor-not-allowed opacity-90"
            />
          </div>

          <div>
            <label className="label">Registered Email</label>
            <input
              type="email"
              readOnly
              value={user?.email || ''}
              className="input bg-cream-100/70 dark:bg-navy-800/60 cursor-not-allowed opacity-90"
            />
          </div>

          <div>
            <label className="label">Base Currency Standard</label>
            <div className="relative">
              <input
                type="text"
                readOnly
                value="₹ INR — Indian Rupee (Fixed Native)"
                className="input bg-cream-100/70 dark:bg-navy-800/60 font-semibold cursor-not-allowed"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-500 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Active
              </span>
            </div>
          </div>

          <div>
            <label className="label">Security Level</label>
            <div className="flex items-center gap-2 p-3 rounded-xl bg-cream-100/70 dark:bg-navy-800/60 border border-cream-200 dark:border-navy-700/60 text-xs text-slate-600 dark:text-slate-300">
              <Shield className="w-4 h-4 text-brand-500 shrink-0" />
              <span>JWT Bearer Token + 256-bit AES</span>
            </div>
          </div>
        </div>
      </div>

      {/* Theme Preference */}
      <div className="card-3d p-6 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
              Appearance Theme
            </h2>
            <p className="text-xs text-slate-400">Select warm ivory or deep navy visual atmosphere</p>
          </div>

          <div className="inline-flex p-1 rounded-full bg-cream-200/60 dark:bg-navy-750 border border-cream-300/60 dark:border-navy-700">
            <button
              onClick={() => theme === 'dark' && toggleTheme()}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              Warm Light
            </button>
            <button
              onClick={() => theme === 'light' && toggleTheme()}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                theme === 'dark'
                  ? 'bg-brand-500 text-white shadow-pill-orange'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Deep Navy
            </button>
          </div>
        </div>
      </div>

      {/* Custom Categories Management */}
      <div className="card-3d p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
            <Tag className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-cream-50">
              Custom Classification Tags
            </h2>
            <p className="text-xs text-slate-400">Add bespoke categories for spending or revenues</p>
          </div>
        </div>

        {/* Add Category Form */}
        <form onSubmit={handleAddCategory} className="flex flex-wrap sm:flex-nowrap gap-3 items-end mb-6">
          <div className="flex-1 min-w-[200px]">
            <label className="label">New Tag Name</label>
            <input
              type="text"
              placeholder="e.g. Mutual Funds, Pet Care, SaaS..."
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="input"
            />
          </div>

          <div className="w-36">
            <label className="label">Type</label>
            <select
              value={newCatType}
              onChange={(e) => setNewCatType(e.target.value)}
              className="input"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <Button
            type="submit"
            loading={addingCat}
            icon={Plus}
            className="w-full sm:w-auto"
          >
            Add Tag
          </Button>
        </form>

        {/* Categories List */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Active Registered Tags ({categories.length})
          </h3>
          {loadingCats ? (
            <div className="flex gap-2 animate-pulse">
              <div className="h-8 w-24 bg-cream-200 dark:bg-navy-750 rounded-full" />
              <div className="h-8 w-24 bg-cream-200 dark:bg-navy-750 rounded-full" />
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-navy-850 border border-cream-200 dark:border-navy-750 text-xs font-medium group hover:border-brand-500/40 transition-colors"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      cat.type === 'income' ? 'bg-emerald-500' : 'bg-brand-500'
                    }`}
                  />
                  <span className="capitalize text-slate-800 dark:text-cream-100 font-semibold font-display">
                    {cat.name}
                  </span>
                  {!cat.isDefault && (
                    <button
                      onClick={() => handleDeleteCategory(cat._id)}
                      className="text-slate-400 hover:text-rose-500 transition-colors ml-1"
                      title="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
