const mongoose = require('mongoose');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const { AppError } = require('../middleware/errorHandler');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const DEFAULT_EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Rent',
  'Entertainment',
  'Health',
  'Education',
  'Subscription',
  'Other',
];

const DEFAULT_INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Gift',
  'Other',
];

const getDefaults = (type) => {
  if (type === 'income') {
    return [...DEFAULT_INCOME_CATEGORIES];
  }
  if (type === 'expense') {
    return [...DEFAULT_EXPENSE_CATEGORIES];
  }
  return [...new Set([...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES])];
};

const getAll = async (userId, type) => {
  const filter = { user: userId };
  if (type) {
    filter.type = type;
  }

  const customCategories = await Category.find(filter);
  const customNames = customCategories.map((c) => c.name);

  const defaults = getDefaults(type);

  const combined = [...new Set([...defaults, ...customNames])];

  return combined;
};

const create = async (userId, data) => {
  try {
    const category = await Category.create({ ...data, user: userId });
    return category;
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError('Category already exists', 409);
    }
    throw error;
  }
};

const update = async (userId, categoryId, data) => {
  if (!isValidId(categoryId)) {
    throw new AppError('Invalid category ID', 400);
  }

  const category = await Category.findOneAndUpdate(
    { _id: categoryId, user: userId },
    data,
    { new: true, runValidators: true }
  );

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  return category;
};

const deleteCategory = async (userId, categoryId) => {
  if (!isValidId(categoryId)) {
    throw new AppError('Invalid category ID', 400);
  }

  const category = await Category.findOne({ _id: categoryId, user: userId });
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  const transactionCount = await Transaction.countDocuments({
    user: userId,
    category: category.name,
  });

  if (transactionCount > 0) {
    throw new AppError(
      'Cannot delete category that is used in existing transactions',
      400
    );
  }

  await Category.findByIdAndDelete(categoryId);

  return category;
};

module.exports = {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
  getDefaults,
  getAll,
  create,
  update,
  delete: deleteCategory,
};
