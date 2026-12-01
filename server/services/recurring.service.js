const mongoose = require('mongoose');
const Recurring = require('../models/RecurringTransaction');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { AppError } = require('../middleware/errorHandler');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const calculateNextDate = (currentDate, frequency) => {
  const date = new Date(currentDate);
  const originalDay = date.getDate();

  switch (frequency) {
    case 'daily':
      date.setDate(date.getDate() + 1);
      break;
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'biweekly':
      date.setDate(date.getDate() + 14);
      break;
    case 'monthly': {
      const nextMonth = date.getMonth() + 1;
      date.setMonth(nextMonth);
      const daysInNextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      if (originalDay > daysInNextMonth) {
        date.setDate(daysInNextMonth);
      }
      break;
    }
    case 'quarterly': {
      const nextMonth = date.getMonth() + 3;
      date.setMonth(nextMonth);
      const daysInNextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      if (originalDay > daysInNextMonth) {
        date.setDate(daysInNextMonth);
      }
      break;
    }
    case 'yearly': {
      date.setFullYear(date.getFullYear() + 1);
      const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      if (originalDay > daysInMonth) {
        date.setDate(daysInMonth);
      }
      break;
    }
    default:
      throw new AppError(`Unknown frequency: ${frequency}`, 400);
  }

  return date;
};

const create = async (userId, data) => {
  let account;
  if (data.account && isValidId(data.account)) {
    account = await Account.findOne({ _id: data.account, user: userId });
    if (!account) {
      throw new AppError('Account not found or does not belong to user', 404);
    }
  } else if (data.account) {
    throw new AppError('Invalid account ID', 400);
  } else {
    account = await Account.findOne({ user: userId });
    if (!account) {
      account = await Account.create({
        user: userId,
        name: 'Cash Reserve',
        type: 'cash',
        balance: 0,
      });
    }
  }

  const recurring = await Recurring.create({
    ...data,
    account: account._id,
    user: userId,
    nextDate: data.startDate,
  });

  return Recurring.findById(recurring._id).populate('account', 'name type');
};

const getAll = async (userId) => {
  const recurrings = await Recurring.find({ user: userId }).populate('account', 'name type');
  return recurrings;
};

const update = async (userId, recurringId, data) => {
  if (!isValidId(recurringId)) {
    throw new AppError('Invalid recurring ID', 400);
  }

  const existing = await Recurring.findOne({ _id: recurringId, user: userId });
  if (!existing) {
    throw new AppError('Recurring transaction not found', 404);
  }

  if (data.frequency || data.startDate) {
    const frequency = data.frequency || existing.frequency;
    const startDate = data.startDate || existing.startDate;
    data.nextDate = calculateNextDate(new Date(startDate), frequency);
  }

  const recurring = await Recurring.findOneAndUpdate(
    { _id: recurringId, user: userId },
    data,
    { new: true, runValidators: true }
  );

  return recurring;
};

const deleteRecurring = async (userId, recurringId) => {
  if (!isValidId(recurringId)) {
    throw new AppError('Invalid recurring ID', 400);
  }

  const recurring = await Recurring.findOneAndDelete({ _id: recurringId, user: userId });
  if (!recurring) {
    throw new AppError('Recurring transaction not found', 404);
  }

  return recurring;
};

const processRecurring = async () => {
  const now = new Date();

  const recurrings = await Recurring.find({
    isActive: true,
    nextDate: { $lte: now },
    $or: [
      { endDate: null },
      { endDate: { $exists: false } },
      { endDate: { $gte: now } },
    ],
  });

  const results = { processed: 0, skipped: 0, errors: 0 };

  for (const recurring of recurrings) {
    try {
      const startOfDay = new Date(recurring.nextDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(recurring.nextDate);
      endOfDay.setHours(23, 59, 59, 999);

      const existingTransaction = await Transaction.findOne({
        recurringId: recurring._id,
        date: { $gte: startOfDay, $lte: endOfDay },
      });

      if (existingTransaction) {
        results.skipped++;
        const newNextDate = calculateNextDate(recurring.nextDate, recurring.frequency);
        await Recurring.findByIdAndUpdate(recurring._id, {
          nextDate: newNextDate,
          lastProcessed: now,
        });
        continue;
      }

      await Transaction.create({
        user: recurring.user,
        type: recurring.type,
        category: recurring.category,
        amount: recurring.amount,
        account: recurring.account,
        date: recurring.nextDate,
        note: recurring.note || `Recurring: ${recurring.category}`,
        recurringId: recurring._id,
      });

      const newNextDate = calculateNextDate(recurring.nextDate, recurring.frequency);

      await Recurring.findByIdAndUpdate(recurring._id, {
        nextDate: newNextDate,
        lastProcessed: now,
      });

      results.processed++;
    } catch (error) {
      console.error(`[Recurring] Error processing recurring ${recurring._id}:`, error.message);
      results.errors++;
    }
  }

  console.log(`[Recurring] Results: ${results.processed} processed, ${results.skipped} skipped, ${results.errors} errors`);
  return results;
};

module.exports = {
  create,
  getAll,
  update,
  delete: deleteRecurring,
  processRecurring,
  calculateNextDate,
};
