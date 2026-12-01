const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { AppError } = require('../middleware/errorHandler');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const escapeCsvField = (field) => {
  if (field === null || field === undefined) return '';
  const str = String(field).trim();
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
};

const formatCsvDate = (dateVal, timeZone = 'Asia/Kolkata') => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return d.toISOString().split('T')[0];
  }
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
    // Fall back to user's first existing account or auto-create a default Cash account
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

  const transaction = await Transaction.create({ ...data, account: account._id, user: userId });

  return Transaction.findById(transaction._id).populate('account', 'name type');
};

const buildFilter = (userId, query) => {
  const filter = { user: userId };

  if (query.type) {
    filter.type = query.type;
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.account) {
    if (isValidId(query.account)) {
      filter.account = query.account;
    }
  }

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) {
      filter.date.$gte = new Date(query.startDate);
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(query.endDate)) {
        end.setHours(23, 59, 59, 999);
      }
      filter.date.$lte = end;
    }
  }

  if (query.minAmount || query.maxAmount) {
    filter.amount = {};
    if (query.minAmount) {
      filter.amount.$gte = Number(query.minAmount);
    }
    if (query.maxAmount) {
      filter.amount.$lte = Number(query.maxAmount);
    }
  }

  if (query.search) {
    const searchRegex = new RegExp(query.search, 'i');
    filter.$or = [
      { note: { $regex: searchRegex } },
      { category: { $regex: searchRegex } },
    ];
  }

  return filter;
};

const getAll = async (userId, query = {}) => {
  const filter = buildFilter(userId, query);

  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 10;
  const skip = (page - 1) * limit;
  const sort = query.sort || '-date';

  const [transactions, totalTransactions] = await Promise.all([
    Transaction.find(filter)
      .populate('account', 'name type')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalTransactions / limit);

  return {
    transactions,
    pagination: {
      currentPage: page,
      totalPages,
      totalTransactions,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

const getById = async (userId, transactionId) => {
  if (!isValidId(transactionId)) {
    throw new AppError('Invalid transaction ID', 400);
  }

  const transaction = await Transaction.findOne({
    _id: transactionId,
    user: userId,
  }).populate('account', 'name type');

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  return transaction;
};

const update = async (userId, transactionId, data) => {
  if (!isValidId(transactionId)) {
    throw new AppError('Invalid transaction ID', 400);
  }

  if (data.account) {
    const account = await Account.findOne({ _id: data.account, user: userId });
    if (!account) {
      throw new AppError('Account not found or does not belong to user', 404);
    }
  }

  const transaction = await Transaction.findOneAndUpdate(
    { _id: transactionId, user: userId },
    data,
    { new: true, runValidators: true }
  ).populate('account', 'name type');

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  return transaction;
};

const deleteTransaction = async (userId, transactionId) => {
  if (!isValidId(transactionId)) {
    throw new AppError('Invalid transaction ID', 400);
  }

  const transaction = await Transaction.findOneAndDelete({
    _id: transactionId,
    user: userId,
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  return transaction;
};

const exportCsv = async (userId, query = {}) => {
  const filter = buildFilter(userId, query);
  const timeZone = query.timezone || 'Asia/Kolkata';

  const transactions = await Transaction.find(filter)
    .populate('account', 'name type')
    .sort('-date');

  let csv = '\uFEFFDate,Type,Category,Account,Amount,Note\n';

  for (const t of transactions) {
    const date = formatCsvDate(t.date, timeZone);
    const rawType = t.type || '';
    const type = escapeCsvField(rawType.charAt(0).toUpperCase() + rawType.slice(1).toLowerCase());
    const category = escapeCsvField(t.category || '');
    const accountName = t.account && typeof t.account === 'object' ? t.account.name : (t.account || '');
    const account = escapeCsvField(accountName);
    const amount = escapeCsvField(t.amount !== undefined && t.amount !== null ? t.amount : '');
    const note = escapeCsvField(t.note || '');

    csv += `${date},${type},${category},${account},${amount},${note}\n`;
  }

  return csv;
};

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: deleteTransaction,
  exportCsv,
};
