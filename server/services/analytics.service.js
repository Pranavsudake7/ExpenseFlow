const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const { AppError } = require('../middleware/errorHandler');

const parseRangeBoundary = (dateStr, isEnd = false) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;

  if (typeof dateStr === 'string' && dateStr.length <= 10) {
    const [year, month, day] = dateStr.split('-').map(Number);
    if (isEnd) {
      // 23:59:59.999 in IST (+05:30)
      const endIST = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));
      endIST.setMinutes(endIST.getMinutes() - 330);
      return endIST;
    } else {
      // 00:00:00.000 in IST (+05:30)
      const startIST = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
      startIST.setMinutes(startIST.getMinutes() - 330);
      return startIST;
    }
  }

  if (isEnd) {
    d.setHours(23, 59, 59, 999);
  }
  return d;
};

const getSummary = async (userId, startDate, endDate) => {
  const matchStage = {
    user: new mongoose.Types.ObjectId(userId),
  };

  if (startDate || endDate) {
    matchStage.date = {};
    if (startDate) matchStage.date.$gte = parseRangeBoundary(startDate, false);
    if (endDate) matchStage.date.$lte = parseRangeBoundary(endDate, true);
  }

  const result = await Transaction.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalIncome: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
          },
        },
        totalExpenses: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
          },
        },
        transactionCount: { $sum: 1 },
      },
    },
  ]);

  const summary = result[0] || { totalIncome: 0, totalExpenses: 0, transactionCount: 0 };
  summary.netSavings = summary.totalIncome - summary.totalExpenses;
  delete summary._id;

  // Calculate live balances across all user accounts
  let accounts = await Account.find({ user: userId });
  if (accounts.length === 0) {
    accounts = await Account.create([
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
  }
  let totalBalance = 0;
  let liquidBalance = 0;
  let bankLiquidity = 0;
  let cashLiquidity = 0;

  for (const acc of accounts) {
    const accTx = await Transaction.aggregate([
      { $match: { account: acc._id, user: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
          expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
        },
      },
    ]);
    const accTotals = accTx[0] || { income: 0, expense: 0 };
    const startingBalance =
      acc.initialBalance !== undefined && acc.initialBalance !== null
        ? acc.initialBalance
        : (acc.balance || 0);
    const currentAccBalance = startingBalance + accTotals.income - accTotals.expense;

    totalBalance += currentAccBalance;

    // Liquid accounts (exclude credit cards)
    if (acc.type !== 'credit_card') {
      liquidBalance += currentAccBalance;
      if (acc.type === 'cash' || acc.type === 'wallet') {
        cashLiquidity += currentAccBalance;
      } else {
        bankLiquidity += currentAccBalance;
      }
    }
  }

  // If user has zero registered accounts yet, fallback to net savings
  if (accounts.length === 0) {
    totalBalance = summary.netSavings;
    liquidBalance = summary.netSavings;
  }

  summary.totalBalance = totalBalance;
  summary.liquidBalance = liquidBalance;
  summary.bankLiquidity = bankLiquidity;
  summary.cashLiquidity = cashLiquidity;
  summary.savingsRate =
    summary.totalIncome > 0
      ? Math.max(0, Math.round(((summary.totalIncome - summary.totalExpenses) / summary.totalIncome) * 100))
      : 0;

  return summary;
};

const getTrends = async (userId, startDate, endDate, groupBy = 'month', targetMonth = null, targetYear = null) => {
  const matchStage = {
    user: new mongoose.Types.ObjectId(userId),
  };

  if (groupBy === 'day') {
    const now = new Date();
    const year = targetYear ? parseInt(targetYear, 10) : now.getFullYear();
    const month = targetMonth ? parseInt(targetMonth, 10) : now.getMonth() + 1;

    // Use UTC range corresponding to 00:00:00 to 23:59:59 in IST (UTC+05:30)
    const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    start.setMinutes(start.getMinutes() - 330);

    const daysInMonth = new Date(year, month, 0).getDate();
    const end = new Date(Date.UTC(year, month - 1, daysInMonth, 23, 59, 59, 999));
    end.setMinutes(end.getMinutes() - 330);

    matchStage.date = { $gte: start, $lte: end };

    const rawDaily = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { $dayOfMonth: { date: '$date', timezone: '+05:30' } },
          income: {
            $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
          },
          expense: {
            $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
          },
        },
      },
    ]);

    const dailyMap = {};
    rawDaily.forEach((item) => {
      dailyMap[item._id] = { income: item.income, expense: item.expense };
    });

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthAbbr = monthNames[month - 1];

    const timeline = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const data = dailyMap[day] || { income: 0, expense: 0 };
      const dayStr = day < 10 ? `0${day}` : `${day}`;
      timeline.push({
        date: `${year}-${month < 10 ? '0' + month : month}-${dayStr}`,
        label: `${day} ${monthAbbr}`,
        day,
        income: data.income,
        expense: data.expense,
        net: data.income - data.expense,
      });
    }

    return timeline;
  }

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (startDate || endDate) {
    matchStage.date = {};
    if (startDate) matchStage.date.$gte = parseRangeBoundary(startDate, false);
    if (endDate) matchStage.date.$lte = parseRangeBoundary(endDate, true);
  } else {
    // Default to last 6 continuous calendar months ending at current month
    const rollingStart = new Date(Date.UTC(currentYear, currentMonth - 6, 1, 0, 0, 0));
    rollingStart.setMinutes(rollingStart.getMinutes() - 330);
    matchStage.date = { $gte: rollingStart };
  }

  const rawMonthly = await Transaction.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          year: { $year: { date: '$date', timezone: '+05:30' } },
          month: { $month: { date: '$date', timezone: '+05:30' } },
        },
        income: {
          $sum: {
            $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0],
          },
        },
        expense: {
          $sum: {
            $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0],
          },
        },
      },
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 },
    },
  ]);

  const monthlyMap = {};
  rawMonthly.forEach((item) => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
    monthlyMap[key] = { income: item.income, expense: item.expense };
  });

  // Ensure continuous timeline of 6 months ending in the current month (e.g. Jul 2026 to Dec 2026)
  const timeline = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(currentYear, currentMonth - 1 - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const key = `${y}-${String(m).padStart(2, '0')}`;
    const data = monthlyMap[key] || { income: 0, expense: 0 };
    timeline.push({
      month: key,
      income: data.income,
      expense: data.expense,
      net: data.income - data.expense,
    });
  }

  return timeline;
};

const getCategoryBreakdown = async (userId, startDate, endDate, type = 'expense') => {
  const matchStage = {
    user: new mongoose.Types.ObjectId(userId),
    type,
  };

  if (startDate || endDate) {
    matchStage.date = {};
    if (startDate) matchStage.date.$gte = parseRangeBoundary(startDate, false);
    if (endDate) matchStage.date.$lte = parseRangeBoundary(endDate, true);
  }

  const result = await Transaction.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);

  const grandTotal = result.reduce((sum, item) => sum + item.total, 0);

  return result.map((item) => ({
    category: item._id,
    total: item.total,
    count: item.count,
    percentage: grandTotal > 0 ? Math.round((item.total / grandTotal) * 10000) / 100 : 0,
  }));
};

const getAccountSummary = async (userId) => {
  const accounts = await Account.find({ user: userId });

  const summaries = await Promise.all(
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
            transactionCount: { $sum: 1 },
            lastTransactionDate: { $max: '$date' },
          },
        },
      ]);

      const totals = result[0] || {
        totalIncome: 0,
        totalExpense: 0,
        transactionCount: 0,
        lastTransactionDate: null,
      };

      const balance = (account.initialBalance || 0) + totals.totalIncome - totals.totalExpense;

      return {
        _id: account._id,
        name: account.name,
        type: account.type,
        balance,
        transactionCount: totals.transactionCount,
        lastTransactionDate: totals.lastTransactionDate,
      };
    })
  );

  return summaries;
};

module.exports = {
  getSummary,
  getTrends,
  getCategoryBreakdown,
  getAccountSummary,
};
