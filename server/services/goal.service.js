const mongoose = require('mongoose');
const Goal = require('../models/SavingsGoal');
const { AppError } = require('../middleware/errorHandler');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const calculateProgress = (goal) => {
  const goalObj = goal.toObject ? goal.toObject() : { ...goal };
  const currentAmount = goalObj.currentAmount || 0;
  const targetAmount = goalObj.targetAmount || 0;

  goalObj.progress = targetAmount > 0 ? Math.round((currentAmount / targetAmount) * 10000) / 100 : 0;
  goalObj.remaining = targetAmount - currentAmount;

  if (goalObj.targetDate) {
    const now = new Date();
    const target = new Date(goalObj.targetDate);
    const diffMs = target.getTime() - now.getTime();
    goalObj.daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  return goalObj;
};

const create = async (userId, data) => {
  const goal = await Goal.create({ ...data, user: userId });
  return goal;
};

const getAll = async (userId) => {
  const goals = await Goal.find({ user: userId });
  return goals.map((goal) => calculateProgress(goal));
};

const getById = async (userId, goalId) => {
  if (!isValidId(goalId)) {
    throw new AppError('Invalid goal ID', 400);
  }

  const goal = await Goal.findOne({ _id: goalId, user: userId });
  if (!goal) {
    throw new AppError('Goal not found', 404);
  }

  return calculateProgress(goal);
};

const update = async (userId, goalId, data) => {
  if (!isValidId(goalId)) {
    throw new AppError('Invalid goal ID', 400);
  }

  delete data.user;

  const goal = await Goal.findOneAndUpdate(
    { _id: goalId, user: userId },
    data,
    { new: true, runValidators: true }
  );

  if (!goal) {
    throw new AppError('Goal not found', 404);
  }

  return calculateProgress(goal);
};

const deleteGoal = async (userId, goalId) => {
  if (!isValidId(goalId)) {
    throw new AppError('Invalid goal ID', 400);
  }

  const goal = await Goal.findOneAndDelete({ _id: goalId, user: userId });
  if (!goal) {
    throw new AppError('Goal not found', 404);
  }

  return goal;
};

const addFunds = async (userId, goalId, amount) => {
  if (!isValidId(goalId)) {
    throw new AppError('Invalid goal ID', 400);
  }

  if (!amount || amount <= 0) {
    throw new AppError('Amount must be greater than 0', 400);
  }

  const goal = await Goal.findOne({ _id: goalId, user: userId });
  if (!goal) {
    throw new AppError('Goal not found', 404);
  }

  let newAmount = goal.currentAmount + amount;
  if (newAmount > goal.targetAmount) {
    newAmount = goal.targetAmount;
  }

  goal.currentAmount = newAmount;
  await goal.save();

  return calculateProgress(goal);
};

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: deleteGoal,
  addFunds,
};
