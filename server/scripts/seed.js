const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Load environment variables
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach((line) => {
    const [key, ...vals] = line.split('=');
    if (key && key.trim() && !key.startsWith('#')) {
      process.env[key.trim()] = vals.join('=').trim();
    }
  });
}

const User = require('../models/User');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const RecurringTransaction = require('../models/RecurringTransaction');
const SavingsGoal = require('../models/SavingsGoal');
const Category = require('../models/Category');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/expenseflow';

async function seedDemoData() {
  try {
    console.log('[Seed] Connecting to MongoDB:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);

    const DEMO_EMAIL = 'demo@expenseflow.app';
    const DEMO_PASSWORD = 'Demo@ExpenseFlow123';

    // Check if demo user already exists
    let demoUser = await User.findOne({ email: DEMO_EMAIL });
    if (demoUser) {
      console.log('[Seed] Existing demo user found. Cleaning old demo records...');
      await Promise.all([
        Transaction.deleteMany({ user: demoUser._id }),
        Account.deleteMany({ user: demoUser._id }),
        Budget.deleteMany({ user: demoUser._id }),
        RecurringTransaction.deleteMany({ user: demoUser._id }),
        SavingsGoal.deleteMany({ user: demoUser._id }),
        Category.deleteMany({ user: demoUser._id }),
        User.deleteOne({ _id: demoUser._id }),
      ]);
    }

    console.log('[Seed] Creating demo user...');
    demoUser = await User.create({
      name: 'Aditya Sharma',
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD, // Will be hashed by pre-save hook
      currency: '₹',
    });

    console.log('[Seed] Creating 5 realistic accounts...');
    const accountsData = [
      { name: 'HDFC Salary Account', type: 'bank_account', balance: 75000, description: 'Primary salary credit account' },
      { name: 'ICICI Emergency Savings', type: 'savings', balance: 145000, description: 'High-interest emergency fund' },
      { name: 'Cash in Hand', type: 'cash', balance: 7500, description: 'Physical cash for daily local expenses' },
      { name: 'Paytm / UPI Wallet', type: 'wallet', balance: 4200, description: 'Fast mobile payments & merchant scanner' },
      { name: 'SBI Cashback Credit Card', type: 'credit_card', balance: 0, description: 'Online shopping & utility rewards card' },
    ];

    const createdAccounts = await Account.insertMany(
      accountsData.map((acc) => ({ ...acc, user: demoUser._id }))
    );

    const hdfcAcc = createdAccounts.find((a) => a.name.includes('HDFC'));
    const iciciAcc = createdAccounts.find((a) => a.name.includes('ICICI'));
    const cashAcc = createdAccounts.find((a) => a.name.includes('Cash'));
    const upiAcc = createdAccounts.find((a) => a.name.includes('UPI'));
    const ccAcc = createdAccounts.find((a) => a.name.includes('Credit'));

    console.log('[Seed] Creating custom categories...');
    const customCatsData = [
      { name: 'Gym & Fitness', type: 'expense', icon: 'HeartPulse' },
      { name: 'Freelance Design', type: 'income', icon: 'Briefcase' },
      { name: 'Gadgets & Tech', type: 'expense', icon: 'Tv' },
      { name: 'Mutual Fund SIP', type: 'expense', icon: 'TrendingUp' },
    ];

    await Category.insertMany(
      customCatsData.map((cat) => ({ ...cat, user: demoUser._id }))
    );

    console.log('[Seed] Creating 4 savings goals...');
    const now = new Date();
    const goalsData = [
      {
        name: 'Emergency Fund (6 Months)',
        targetAmount: 300000,
        currentAmount: 195000,
        targetDate: new Date(now.getFullYear(), now.getMonth() + 8, 1),
        description: 'Safety net for rent, medical, and living essentials',
      },
      {
        name: 'MacBook Pro M3 Max',
        targetAmount: 180000,
        currentAmount: 125000,
        targetDate: new Date(now.getFullYear(), now.getMonth() + 3, 15),
        description: 'Upgraded machine for heavy full-stack development',
      },
      {
        name: 'Goa Friends Trip',
        targetAmount: 45000,
        currentAmount: 34500,
        targetDate: new Date(now.getFullYear(), now.getMonth() + 2, 10),
        description: 'Annual weekend getaway in South Goa',
      },
      {
        name: 'Royal Enfield Hunter 350',
        targetAmount: 220000,
        currentAmount: 88000,
        targetDate: new Date(now.getFullYear() + 1, 3, 1),
        description: 'Commuter bike with custom saddlebags',
      },
    ];

    await SavingsGoal.insertMany(
      goalsData.map((g) => ({ ...g, user: demoUser._id }))
    );

    console.log('[Seed] Creating monthly budgets for current month...');
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const budgetsData = [
      { category: 'overall', amount: 55000, month: currentMonth, year: currentYear },
      { category: 'Food', amount: 12000, month: currentMonth, year: currentYear },
      { category: 'Rent', amount: 15000, month: currentMonth, year: currentYear },
      { category: 'Shopping', amount: 8000, month: currentMonth, year: currentYear },
      { category: 'Travel', amount: 5000, month: currentMonth, year: currentYear },
      { category: 'Bills', amount: 6000, month: currentMonth, year: currentYear },
      { category: 'Entertainment', amount: 4000, month: currentMonth, year: currentYear },
      { category: 'Health', amount: 3500, month: currentMonth, year: currentYear },
    ];

    await Budget.insertMany(
      budgetsData.map((b) => ({ ...b, user: demoUser._id }))
    );

    console.log('[Seed] Creating 5 recurring transactions...');
    const recurringData = [
      {
        type: 'income',
        amount: 65000,
        category: 'Salary',
        account: hdfcAcc._id,
        note: 'Monthly Senior Engineer salary credit',
        frequency: 'monthly',
        startDate: new Date(now.getFullYear(), now.getMonth() - 5, 1),
        nextDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
        isActive: true,
      },
      {
        type: 'expense',
        amount: 14500,
        category: 'Rent',
        account: hdfcAcc._id,
        note: 'Apartment monthly rent payment',
        frequency: 'monthly',
        startDate: new Date(now.getFullYear(), now.getMonth() - 5, 5),
        nextDate: new Date(now.getFullYear(), now.getMonth() + 1, 5),
        isActive: true,
      },
      {
        type: 'expense',
        amount: 649,
        category: 'Subscription',
        account: ccAcc._id,
        note: 'Netflix 4K Premium Plan',
        frequency: 'monthly',
        startDate: new Date(now.getFullYear(), now.getMonth() - 4, 15),
        nextDate: new Date(now.getFullYear(), now.getMonth() + 1, 15),
        isActive: true,
      },
      {
        type: 'expense',
        amount: 943,
        category: 'Bills',
        account: upiAcc._id,
        note: 'Airtel Xstream Fiber 200Mbps',
        frequency: 'monthly',
        startDate: new Date(now.getFullYear(), now.getMonth() - 4, 18),
        nextDate: new Date(now.getFullYear(), now.getMonth() + 1, 18),
        isActive: true,
      },
      {
        type: 'expense',
        amount: 5000,
        category: 'Investment',
        account: iciciAcc._id,
        note: 'Nifty 50 Index Fund SIP',
        frequency: 'monthly',
        startDate: new Date(now.getFullYear(), now.getMonth() - 5, 10),
        nextDate: new Date(now.getFullYear(), now.getMonth() + 1, 10),
        isActive: true,
      },
    ];

    await RecurringTransaction.insertMany(
      recurringData.map((r) => ({ ...r, user: demoUser._id }))
    );

    console.log('[Seed] Generating 50+ realistic Indian transactions across past 5 months...');
    const transactions = [];

    // Helper to generate past dates
    const makeDate = (monthsAgo, day) => {
      const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day, 12, 0, 0);
      return d;
    };

    // Month offsets: 4 months ago, 3 months ago, 2 months ago, 1 month ago, and current month
    for (let m = 4; m >= 0; m--) {
      // Monthly Salary
      transactions.push({
        user: demoUser._id,
        type: 'income',
        amount: 65000,
        category: 'Salary',
        account: hdfcAcc._id,
        note: 'Monthly tech salary credit',
        date: makeDate(m, 1),
      });

      // Freelance / Bonus
      if (m % 2 === 0) {
        transactions.push({
          user: demoUser._id,
          type: 'income',
          amount: m === 0 ? 12500 : 18000,
          category: 'Freelance',
          account: iciciAcc._id,
          note: 'Full-stack consulting & UI architecture client project',
          date: makeDate(m, 12),
        });
      }

      // Rent
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 14500,
        category: 'Rent',
        account: hdfcAcc._id,
        note: '2BHK Apartment rent via NEFT',
        date: makeDate(m, 5),
      });

      // Groceries (2-3 times a month)
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 3450,
        category: 'Food',
        account: upiAcc._id,
        note: 'Blinkit monthly grocery basket & dairy',
        date: makeDate(m, 3),
      });
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 2890,
        category: 'Food',
        account: upiAcc._id,
        note: 'Zepto weekly essentials & veggies',
        date: makeDate(m, 16),
      });

      // Dining out / Swiggy / Zomato
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 1480,
        category: 'Food',
        account: upiAcc._id,
        note: 'Dinner with friends at Social',
        date: makeDate(m, 8),
      });
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 820,
        category: 'Food',
        account: upiAcc._id,
        note: 'Sunday Biryani on Zomato',
        date: makeDate(m, 22),
      });

      // Fuel / Commute
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 2100,
        category: 'Travel',
        account: ccAcc._id,
        note: 'HP Petrol Pump full tank',
        date: makeDate(m, 6),
      });
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 640,
        category: 'Travel',
        account: upiAcc._id,
        note: 'Uber ride to client meeting',
        date: makeDate(m, 19),
      });

      // Utilities / Electricity / Wi-Fi
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 943,
        category: 'Bills',
        account: upiAcc._id,
        note: 'Airtel Broadband monthly bill',
        date: makeDate(m, 18),
      });
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 1650,
        category: 'Bills',
        account: upiAcc._id,
        note: 'Electricity bill (Bescom / MSEDCL)',
        date: makeDate(m, 11),
      });

      // Subscriptions
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 649,
        category: 'Subscription',
        account: ccAcc._id,
        note: 'Netflix 4K Ultra HD',
        date: makeDate(m, 15),
      });
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 299,
        category: 'Subscription',
        account: ccAcc._id,
        note: 'Spotify Premium Family Plan',
        date: makeDate(m, 24),
      });

      // Investments
      transactions.push({
        user: demoUser._id,
        type: 'expense',
        amount: 5000,
        category: 'Investment',
        account: iciciAcc._id,
        note: 'Index Fund SIP auto-debit',
        date: makeDate(m, 10),
      });

      // Occasional shopping / Medical / Entertainment
      if (m % 2 === 0) {
        transactions.push({
          user: demoUser._id,
          type: 'expense',
          amount: 4200,
          category: 'Shopping',
          account: ccAcc._id,
          note: 'Myntra apparel & sneaker sale',
          date: makeDate(m, 14),
        });
      } else {
        transactions.push({
          user: demoUser._id,
          type: 'expense',
          amount: 1250,
          category: 'Entertainment',
          account: upiAcc._id,
          note: 'PVR IMAX Movie Tickets & Popcorn',
          date: makeDate(m, 21),
        });
      }

      // Pharmacy / Health
      if (m === 1 || m === 3) {
        transactions.push({
          user: demoUser._id,
          type: 'expense',
          amount: 1450,
          category: 'Health',
          account: cashAcc._id,
          note: 'Apollo Pharmacy vitamins & allergy meds',
          date: makeDate(m, 25),
        });
      }
    }

    console.log(`[Seed] Inserting ${transactions.length} transactions into MongoDB...`);
    await Transaction.insertMany(transactions);

    console.log('[Seed] Seeding completed successfully!');
    console.log('---------------------------------------------------------');
    console.log('DEMO ACCOUNT READY:');
    console.log(`  Email:    ${DEMO_EMAIL}`);
    console.log(`  Password: ${DEMO_PASSWORD}`);
    console.log(`  Records:  ${transactions.length} Transactions | 5 Accounts | 8 Budgets | 4 Goals | 5 Recurring`);
    console.log('---------------------------------------------------------');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
}

seedDemoData();
