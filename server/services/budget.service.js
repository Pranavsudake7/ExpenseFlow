const mongoose = require('mongoose');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { AppError } = require('../middleware/errorHandler');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const create = async (userId, data) => {
  const existing = await Budget.findOne({
    user: userId,
    category: data.category,
    month: data.month,
    year: data.year,
  });

  if (existing) {
    throw new AppError('Budget already exists for this category and period', 409);
  }

  const budget = await Budget.create({ ...data, user: userId });
  return budget;
};

const getAll = async (userId, month, year) => {
  const filter = { user: userId };

  if (month) {
    filter.month = parseInt(month, 10);
  }
  if (year) {
    filter.year = parseInt(year, 10);
  }

  const budgets = await Budget.find(filter);
  return budgets;
};

const getById = async (userId, budgetId) => {
  if (!isValidId(budgetId)) {
    throw new AppError('Invalid budget ID', 400);
  }

  const budget = await Budget.findOne({ _id: budgetId, user: userId });
  if (!budget) {
    throw new AppError('Budget not found', 404);
  }

  return budget;
};

const update = async (userId, budgetId, data) => {
  if (!isValidId(budgetId)) {
    throw new AppError('Invalid budget ID', 400);
  }

  const budget = await Budget.findOneAndUpdate(
    { _id: budgetId, user: userId },
    data,
    { new: true, runValidators: true }
  );

  if (!budget) {
    throw new AppError('Budget not found', 404);
  }

  return budget;
};

const deleteBudget = async (userId, budgetId) => {
  if (!isValidId(budgetId)) {
    throw new AppError('Invalid budget ID', 400);
  }

  const budget = await Budget.findOneAndDelete({ _id: budgetId, user: userId });
  if (!budget) {
    throw new AppError('Budget not found', 404);
  }

  return budget;
};

const getWarningLevel = (percentage) => {
  if (percentage > 100) return 'exceeded';
  if (percentage >= 90) return 'danger';
  if (percentage >= 75) return 'warning';
  if (percentage >= 50) return 'moderate';
  return 'safe';
};

const getProgress = async (userId, month, year) => {
  const budgets = await Budget.find({
    user: userId,
    month: parseInt(month, 10),
    year: parseInt(year, 10),
  });

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59, 999);

  const progressData = await Promise.all(
    budgets.map(async (budget) => {
      const matchStage = {
        user: new mongoose.Types.ObjectId(userId),
        type: 'expense',
        date: { $gte: startDate, $lte: endDate },
      };

      if (budget.category && budget.category !== 'Overall') {
        matchStage.category = budget.category;
      }

      const result = await Transaction.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            spent: { $sum: '$amount' },
          },
        },
      ]);

      const spent = result[0] ? result[0].spent : 0;
      const remaining = budget.amount - spent;
      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      return {
        _id: budget._id,
        category: budget.category,
        budgetAmount: budget.amount,
        spent,
        remaining,
        percentage: Math.round(percentage * 100) / 100,
        warningLevel: getWarningLevel(percentage),
        month: budget.month,
        year: budget.year,
      };
    })
  );

  return progressData;
};

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: deleteBudget,
  getProgress,
};
