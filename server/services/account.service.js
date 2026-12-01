const mongoose = require('mongoose');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const { AppError } = require('../middleware/errorHandler');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const ensureDefaultAccounts = async (userId) => {
  const existing = await Account.find({ user: userId });
  if (existing.length > 0) return existing;

  return Account.create([
    {
      user: userId,
      name: 'HDFC Salary Account',
      type: 'bank_account',
      balance: 0,
      initialBalance: 0,
      description: 'Primary salary credit & liquid bank reserves',
    },
    {
      user: userId,
      name: 'ICICI Emergency Savings',
      type: 'savings',
      balance: 0,
      initialBalance: 0,
      description: 'High-yield liquid savings fund',
    },
    {
      user: userId,
      name: 'Cash Reserve',
      type: 'cash',
      balance: 0,
      initialBalance: 0,
      description: 'Physical cash in hand',
    },
    {
      user: userId,
      name: 'Paytm / UPI Wallet',
      type: 'wallet',
      balance: 0,
      initialBalance: 0,
      description: 'Instant mobile payments',
    },
  ]);
};

const calculateBalance = async (account) => {
  const result = await Transaction.aggregate([
    { $match: { account: account._id, user: account.user } },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
          },
        },
        totalExpense: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
          },
        },
      },
    },
  ]);

  const totals = result[0] || { totalIncome: 0, totalExpense: 0 };
  const initial =
    account.initialBalance !== undefined && account.initialBalance !== null
      ? account.initialBalance
      : (account.balance || 0);
  const balance = initial + totals.totalIncome - totals.totalExpense;

  return balance;
};

const create = async (userId, data) => {
  const initialBalance =
    data.balance !== undefined
      ? Number(data.balance)
      : (Number(data.initialBalance) || 0);

  const account = await Account.create({
    ...data,
    balance: initialBalance,
    initialBalance: initialBalance,
    user: userId,
  });
  return account;
};

const getAll = async (userId) => {
  let accounts = await Account.find({ user: userId });
  if (accounts.length === 0) {
    accounts = await ensureDefaultAccounts(userId);
  }

  const accountsWithBalances = await Promise.all(
    accounts.map(async (account) => {
      const balance = await calculateBalance(account);
      const accountObj = account.toObject();
      accountObj.balance = balance;
      return accountObj;
    })
  );

  return accountsWithBalances;
};

const getById = async (userId, accountId) => {
  if (!isValidId(accountId)) {
    throw new AppError('Invalid account ID', 400);
  }

  const account = await Account.findOne({ _id: accountId, user: userId });
  if (!account) {
    throw new AppError('Account not found', 404);
  }

  const balance = await calculateBalance(account);
  const accountObj = account.toObject();
  accountObj.balance = balance;

  return accountObj;
};

const update = async (userId, accountId, data) => {
  if (!isValidId(accountId)) {
    throw new AppError('Invalid account ID', 400);
  }

  delete data.user;

  const account = await Account.findOneAndUpdate(
    { _id: accountId, user: userId },
    data,
    { new: true, runValidators: true }
  );

  if (!account) {
    throw new AppError('Account not found', 404);
  }

  return account;
};

const deleteAccount = async (userId, accountId) => {
  if (!isValidId(accountId)) {
    throw new AppError('Invalid account ID', 400);
  }

  const transactionCount = await Transaction.countDocuments({
    account: accountId,
    user: userId,
  });

  if (transactionCount > 0) {
    throw new AppError(
      'Cannot delete account with existing transactions. Please delete or reassign transactions first.',
      400
    );
  }

  const account = await Account.findOneAndDelete({ _id: accountId, user: userId });
  if (!account) {
    throw new AppError('Account not found', 404);
  }

  return account;
};

const getBalances = async (userId) => {
  const accounts = await Account.find({ user: userId });

  const balances = await Promise.all(
    accounts.map(async (account) => {
      const result = await Transaction.aggregate([
        {
          $match: {
            account: account._id,
            user: new mongoose.Types.ObjectId(userId),
          },
        },
        {
          $group: {
            _id: null,
            totalIncome: {
              $sum: {
                $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
              },
            },
            totalExpense: {
              $sum: {
                $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
              },
            },
          },
        },
      ]);

      const totals = result[0] || { totalIncome: 0, totalExpense: 0 };
      const balance = (account.initialBalance || 0) + totals.totalIncome - totals.totalExpense;

      return {
        _id: account._id,
        name: account.name,
        type: account.type,
        initialBalance: account.initialBalance || 0,
        balance,
        income: totals.totalIncome,
        expense: totals.totalExpense,
      };
    })
  );

  return balances;
};

module.exports = {
  create,
  getAll,
  getById,
  update,
  delete: deleteAccount,
  getBalances,
  ensureDefaultAccounts,
};
