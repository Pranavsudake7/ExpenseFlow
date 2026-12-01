const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const User = require('../models/User');
const transactionService = require('./transaction.service');
const analyticsService = require('./analytics.service');

let GoogleGenerativeAI;
try {
  GoogleGenerativeAI = require('@google/generative-ai').GoogleGenerativeAI;
} catch (e) {
  // Graceful fallback if module load fails
}

const formatINR = (amt) => {
  const num = Number(amt) || 0;
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Date helper parser
const parseDateQuery = (text, latestTxDate = null) => {
  const lower = text.toLowerCase();
  const now = new Date();

  // "yesterday"
  if (lower.includes('yesterday')) {
    const d = new Date(now);
    d.setDate(d.getDate() - 1);
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0);
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
    return {
      type: 'day',
      start,
      end,
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
  }

  // "today"
  if (lower.includes('today')) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return {
      type: 'day',
      start,
      end,
      label: 'Today (' + now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) + ')',
    };
  }

  // "that day" or "on that date" (referring to latest transaction date if available)
  if (lower.includes('that day') || lower.includes('that date')) {
    const refDate = latestTxDate ? new Date(latestTxDate) : new Date(now);
    const start = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate(), 0, 0, 0);
    const end = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate(), 23, 59, 59, 999);
    return {
      type: 'day',
      start,
      end,
      label: refDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
  }

  const monthsMap = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11,
  };

  const monthRegexPart = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';

  // Format A: Day then Month (e.g. "30 nov", "30th november", "30th of november 2026")
  const dayThenMonth = new RegExp(`(\\b\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${monthRegexPart})(?:\\s+(\\d{4}))?`, 'i');
  const matchA = lower.match(dayThenMonth);
  if (matchA) {
    const day = parseInt(matchA[1], 10);
    const mStr = matchA[2].toLowerCase();
    const monthIndex = monthsMap[mStr] !== undefined ? monthsMap[mStr] : monthsMap[mStr.slice(0, 3)];
    const year = matchA[3] ? parseInt(matchA[3], 10) : now.getFullYear();

    const start = new Date(Date.UTC(year, monthIndex, day, 0, 0, 0));
    const end = new Date(Date.UTC(year, monthIndex, day, 23, 59, 59, 999));
    return {
      type: 'day',
      start,
      end,
      label: `${day} ${mStr.toUpperCase()} ${year}`,
    };
  }

  // Format B: Month then Day (e.g. "nov 30", "november 30", "november 30th", "nov 30th 2026")
  const monthThenDay = new RegExp(`(${monthRegexPart})\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+(\\d{4}))?`, 'i');
  const matchB = lower.match(monthThenDay);
  if (matchB) {
    const mStr = matchB[1].toLowerCase();
    const day = parseInt(matchB[2], 10);
    const monthIndex = monthsMap[mStr] !== undefined ? monthsMap[mStr] : monthsMap[mStr.slice(0, 3)];
    const year = matchB[3] ? parseInt(matchB[3], 10) : now.getFullYear();

    const start = new Date(Date.UTC(year, monthIndex, day, 0, 0, 0));
    const end = new Date(Date.UTC(year, monthIndex, day, 23, 59, 59, 999));
    return {
      type: 'day',
      start,
      end,
      label: `${day} ${mStr.toUpperCase()} ${year}`,
    };
  }

  // Format C: Numeric dates DD/MM/YYYY or DD-MM-YYYY (exclude rules like 50-30-20)
  if (!lower.includes('50-30-20') && !lower.includes('50/30/20') && !lower.includes('rule')) {
    const numDate = lower.match(/\b(\d{1,2})[-/](\d{1,2})(?:[-/](\d{2,4}))?\b/);
    if (numDate) {
      const day = parseInt(numDate[1], 10);
      const month = parseInt(numDate[2], 10) - 1;
      let year = numDate[3] ? parseInt(numDate[3], 10) : now.getFullYear();
      if (year < 100) year += 2000;

      if (day >= 1 && day <= 31 && month >= 0 && month <= 11) {
        const start = new Date(Date.UTC(year, month, day, 0, 0, 0));
        const end = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
        return {
          type: 'day',
          start,
          end,
          label: `${day}/${month + 1}/${year}`,
        };
      }
    }
  }

  // Format D: "on the 30th" or "on 30th"
  const dayOnly = lower.match(/\bon\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b/);
  if (dayOnly) {
    const day = parseInt(dayOnly[1], 10);
    let month = now.getMonth();
    let year = now.getFullYear();
    // If day exceeds current day, likely refers to last month (e.g. on 30th while today is 1st Dec)
    if (day > now.getDate()) {
      month -= 1;
      if (month < 0) {
        month = 11;
        year -= 1;
      }
    }
    const start = new Date(Date.UTC(year, month, day, 0, 0, 0));
    const end = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
    const mName = new Date(year, month, 1).toLocaleDateString('en-IN', { month: 'short' });
    return {
      type: 'day',
      start,
      end,
      label: `${day} ${mName} ${year}`,
    };
  }

  // "last month"
  if (lower.includes('last month') || lower.includes('previous month')) {
    let year = now.getFullYear();
    let month = now.getMonth();
    if (month === 0) {
      month = 12;
      year -= 1;
    }
    const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const monthName = new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    return {
      type: 'month',
      month,
      year,
      start,
      end,
      label: `Last Month (${monthName})`,
    };
  }

  // "this month"
  if (lower.includes('this month') || lower.includes('current month')) {
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const monthName = new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    return {
      type: 'month',
      month,
      year,
      start,
      end,
      label: `This Month (${monthName})`,
    };
  }

  // Month-only match (e.g. "in november", "spent in nov", "november 2026", "in oct")
  const monthOnlyRegex = new RegExp(`\\b(${monthRegexPart})\\b(?:\\s+(\\d{4}))?`, 'i');
  const mMatch = lower.match(monthOnlyRegex);
  if (mMatch) {
    const mStr = mMatch[1].toLowerCase();
    const monthIndex = monthsMap[mStr] !== undefined ? monthsMap[mStr] : monthsMap[mStr.slice(0, 3)];
    const month = monthIndex + 1;
    const year = mMatch[2] ? parseInt(mMatch[2], 10) : now.getFullYear();
    const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const monthName = new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    return {
      type: 'month',
      month,
      year,
      start,
      end,
      label: `${monthName}`,
    };
  }

  return null;
};

// Check if user is commanding to add/record a transaction
const parseTransactionCommand = (text) => {
  const lower = text.toLowerCase().trim();

  // If text is asking a question or querying info, it is NEVER an action command!
  if (
    lower.includes('?') ||
    lower.startsWith('how much') ||
    lower.startsWith('how many') ||
    lower.startsWith('what') ||
    lower.startsWith('show') ||
    lower.startsWith('did i') ||
    lower.startsWith('check') ||
    lower.startsWith('where') ||
    lower.startsWith('when') ||
    lower.startsWith('can i') ||
    lower.startsWith('tell me') ||
    lower.startsWith('give me') ||
    lower.startsWith('list')
  ) {
    return null;
  }

  const startsWithAdd =
    lower.startsWith('add ') ||
    lower.startsWith('create ') ||
    lower.startsWith('log ') ||
    lower.startsWith('record ') ||
    lower.startsWith('insert ') ||
    lower.startsWith('enter ');

  const naturalSpending =
    (lower.startsWith('spent ') || lower.startsWith('paid ') || lower.startsWith('received ') || lower.startsWith('got ')) &&
    (lower.includes('for ') || lower.includes('on ') || lower.includes('from '));

  if (!startsWithAdd && !naturalSpending) return null;

  const amountMatch =
    lower.match(/(?:(?:rs\.?|inr|₹)\s*(\d+(?:\.\d+)?))|(?:\b(\d+(?:\.\d+)?)\s*(?:rs\.?|inr|rupees?|\/-)?)/i) ||
    lower.match(/\b\d+(?:\.\d+)?\b/);

  if (!amountMatch) return null;
  const amount = parseFloat(amountMatch[1] || amountMatch[2] || amountMatch[0]);
  if (!amount || isNaN(amount) || amount <= 0) return null;

  const isIncome =
    lower.includes('income') ||
    lower.includes('salary') ||
    lower.includes('received') ||
    lower.includes('earned') ||
    lower.includes('credited') ||
    lower.includes('freelance') ||
    lower.includes('cashback') ||
    lower.includes('interest');
  const type = isIncome ? 'income' : 'expense';

  const CATEGORY_MAP = {
    food: ['food', 'lunch', 'dinner', 'breakfast', 'pizza', 'burger', 'restaurant', 'cafe', 'coffee', 'chai', 'tea', 'swiggy', 'zomato', 'grocery', 'groceries', 'snacks', 'samosa'],
    travel: ['travel', 'flight', 'train', 'uber', 'ola', 'auto', 'metro', 'fuel', 'petrol', 'diesel', 'taxi', 'commute', 'toll'],
    bills: ['bill', 'electricity', 'light', 'water', 'wifi', 'internet', 'broadband', 'recharge', 'mobile', 'dth', 'cylinder', 'gas'],
    shopping: ['shopping', 'clothes', 'shoes', 'amazon', 'flipkart', 'myntra', 'gadget', 'iphone', 'laptop'],
    entertainment: ['entertainment', 'movie', 'cinema', 'netflix', 'spotify', 'hotstar', 'prime', 'game', 'concert'],
    health: ['health', 'doctor', 'medicine', 'pharmacy', 'hospital', 'clinic', 'gym', 'fitness', 'protein'],
    education: ['education', 'course', 'books', 'tuition', 'fee', 'school', 'college', 'udemy'],
    housing: ['rent', 'maintenance', 'house', 'flat', 'apartment', 'repair'],
    salary: ['salary', 'paycheck', 'payroll', 'stipend'],
    freelance: ['freelance', 'contract', 'gig', 'project', 'consulting'],
    investment: ['investment', 'stocks', 'mutual fund', 'sip', 'crypto', 'dividend', 'interest'],
  };

  let detectedCategory = type === 'income' ? 'Salary' : 'Food';
  for (const [cat, keywords] of Object.entries(CATEGORY_MAP)) {
    if (keywords.some((k) => lower.includes(k))) {
      detectedCategory = cat.charAt(0).toUpperCase() + cat.slice(1);
      break;
    }
  }

  let note = text
    .replace(/^(add|create|log|record|insert|enter|spent|paid|received|got)\s+/i, '')
    .replace(/(?:rs\.?|inr|₹|\/-)\s*\d+(\.\d+)?/gi, '')
    .replace(/\b\d+(\.\d+)?\s*(?:rs\.?|inr|rupees?|\/-)?/gi, '')
    .replace(/\b(for|on|in|as|of|from)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!note || note.length < 2) {
    note = `${detectedCategory} payment`;
  }

  return {
    type,
    amount,
    category: detectedCategory,
    note,
  };
};

// Try Gemini LLM if GEMINI_API_KEY is available
const askGemini = async (userPrompt, financialContext) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim() || !GoogleGenerativeAI) return null;

  const systemInstruction = `You are FlowAI, the elite, friendly, and omniscient Financial & General Intelligence Copilot of ExpenseFlow.
You are equipped with the user's live financial telemetry. You can answer ANY question the user asks:
- General conversation, greetings, humor, life advice, technology, calculations, math, coding, science, history, etc.
- Questions about their finances, spending history, balances, budgets, and savings goals using the live financial data provided.
- Currency is strictly Indian Rupee (₹ / INR). Format all currency figures cleanly in Indian format (e.g. ₹12,500).
- Keep answers concise, highly informative, structured with markdown bolding and bullet points, and friendly.

User Live Context:
${JSON.stringify(financialContext, null, 2)}
`;

  const genAI = new GoogleGenerativeAI(apiKey.trim());
  const modelsToTry = ['gemini-3-flash-preview', 'gemini-3.8-flash', 'gemini-2.5-flash', 'gemini-2.0-flash'];

  for (const modelName of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction,
      });

      const result = await model.generateContent(userPrompt);
      const response = await result.response;
      const text = response.text();
      if (text) return text;
    } catch (err) {
      console.warn(`[FlowAI] Gemini model ${modelName} failed:`, err.message);
    }
  }

  return null;
};

// Comprehensive Universal Intelligence Engine (for answering literally anything)
const generateUniversalAnswer = async (userId, userMessage, lower, summary, accounts, txs) => {
  // 1. Casual Chit-Chat & Greetings
  if (/^(hi|hello|hey|yo|namaste|hola|bonjour|greetings)\b/i.test(lower)) {
    return `👋 **Hey there! Great to connect with you.**\n\nI'm FlowAI, your personal financial copilot. I have full real-time access to your accounts (**${formatINR(summary.liquidBalance)}** available liquidity) and transaction records.\n\nYou can ask me **anything** — from your spending stats, to budget planning, wealth accumulation tips, or any general topic! How can I help you right now?`;
  }

  if (lower.includes('who are you') || lower.includes('what are you') || lower.includes('your name') || lower.includes('what can you do')) {
    return `🤖 **I am FlowAI — Your Universal Financial & General Intelligence Copilot.**\n\n` +
      `Here is what I can do for you:\n` +
      `• **Analyze Your Spending**: Ask me how much you spent on any day, month, category, or merchant.\n` +
      `• **Live Ledger Control**: Tell me to *"Add ₹500 for lunch"* or *"Log ₹25,000 salary"*, and I'll execute it immediately.\n` +
      `• **Liquidity & Wealth Telemetry**: Track your Net Available Liquidity, bank reserves, and wallet balances.\n` +
      `• **Budget Monitoring**: Warn you when categories reach critical thresholds.\n` +
      `• **General Knowledge & Financial Advisory**: Explain compounding, SIPs, 50/30/20 budget splits, tax deductions, or answer general questions on science, math, coding, and life!\n\n` +
      `Feel free to ask me anything!`;
  }

  if (lower.includes('how are you') || lower.includes('how do you do') || lower.includes('hows it going')) {
    return `⚡ **Operating at 100% capacity!**\n\nAll your financial telemetry is synced, accounts are balanced, and your cron engines are active. Your current Net Available Liquidity stands at **${formatINR(summary.liquidBalance)}**.\n\nWhat would you like to explore or manage today?`;
  }

  if (lower.includes('thank') || lower.includes('thx') || lower.includes('awesome') || lower.includes('great job')) {
    return `✨ **You're very welcome!** It's a pleasure keeping your financial momentum sharp. Let me know whenever you need anything else!`;
  }

  if (lower.includes('joke') || lower.includes('make me laugh') || lower.includes('funny')) {
    const jokes = [
      `😂 **Why did the dollar break up with the rupee?**\nBecause it felt the rupee had too much momentum in ExpenseFlow!`,
      `💸 **Why do bank tellers make great musicians?**\nBecause they know all the best notes and how to balance their chords!`,
      `📈 **What's an inflation joke?**\nI'd tell you, but by the time you get the punchline, it will cost 10% more!`,
      `🏦 **Why was the computer cold?**\nBecause it left all its Windows open after checking its ExpenseFlow dashboard!`,
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  // 2. Affordability & "Can I buy..." Decision Support
  if (lower.includes('can i afford') || lower.includes('should i buy') || lower.includes('can i buy')) {
    const priceMatch = lower.match(/\b\d+(\.\d+)?\b/);
    const itemPrice = priceMatch ? parseFloat(priceMatch[0]) : 0;
    const currentLiquidity = summary.liquidBalance || 0;

    if (itemPrice > 0) {
      if (itemPrice > currentLiquidity) {
        return `⚠️ **Affordability Assessment: Caution Advised**\n\n` +
          `• Target Cost: **${formatINR(itemPrice)}**\n` +
          `• Current Liquid Reserves: **${formatINR(currentLiquidity)}**\n` +
          `• Deficit: **${formatINR(itemPrice - currentLiquidity)}**\n\n` +
          `Purchasing this right now would deplete your liquid reserves into negative territory. Consider allocating toward a **Savings Goal** first!`;
      } else if (itemPrice > currentLiquidity * 0.4) {
        return `💡 **Affordability Assessment: Manageable with Caution**\n\n` +
          `• Target Cost: **${formatINR(itemPrice)}**\n` +
          `• Current Liquid Reserves: **${formatINR(currentLiquidity)}**\n` +
          `• Remaining Liquidity After Purchase: **${formatINR(currentLiquidity - itemPrice)}**\n\n` +
          `You have enough funds, but this purchase consumes **${((itemPrice / currentLiquidity) * 100).toFixed(0)}%** of your available liquidity. Ensure you maintain at least 3-6 months of living expenses in reserve!`;
      } else {
        return `✅ **Affordability Assessment: Safe Purchase**\n\n` +
          `• Target Cost: **${formatINR(itemPrice)}**\n` +
          `• Current Liquid Reserves: **${formatINR(currentLiquidity)}**\n` +
          `• Retained Reserves Post-Purchase: **${formatINR(currentLiquidity - itemPrice)}**\n\n` +
          `This purchase accounts for only **${((itemPrice / currentLiquidity) * 100).toFixed(0)}%** of your liquid assets. You are well within a comfortable safety buffer!`;
      }
    }
  }

  // 3. Financial Advice: 50/30/20 Rule, SIP, Savings Tips
  if (lower.includes('50/30/20') || lower.includes('50 30 20') || lower.includes('50-30-20') || lower.includes('budget rule')) {
    return `📐 **The 50/30/20 Financial Framework**\n\n` +
      `A gold-standard rule for wealth accumulation:\n\n` +
      `1. **50% Needs**: Housing rent, groceries, essential bills, utilities, insurance.\n` +
      `2. **30% Wants**: Dining out, travel, entertainment, hobby shopping.\n` +
      `3. **20% Savings & Investments**: Emergency fund, Mutual Fund SIPs, retirement accounts.\n\n` +
      `💡 _Based on your ExpenseFlow profile, aim to automate 20% of all incoming salary immediately into ICICI Emergency Savings or index funds!_`;
  }

  if (lower.includes('sip') || lower.includes('mutual fund') || lower.includes('how to invest') || lower.includes('investing')) {
    return `📈 **Systematic Investment Plan (SIP) & Wealth Compounding**\n\n` +
      `• **What is SIP?**: Investing a fixed amount monthly into diversified equity mutual funds, averaging out market volatility (Rupee Cost Averaging).\n` +
      `• **Power of Compounding**: Investing **₹5,000/month** at an assumed 12% annual return yields:\n` +
      `  - 5 Years: **~₹4.1 Lakhs** (Investment: ₹3 Lakhs)\n` +
      `  - 10 Years: **~₹11.6 Lakhs** (Investment: ₹6 Lakhs)\n` +
      `  - 20 Years: **~₹49.9 Lakhs** (Investment: ₹12 Lakhs)\n\n` +
      `💡 _Rule of thumb: Start with broad index funds (Nifty 50) and step up your SIP by 10% each year!_`;
  }

  if (lower.includes('emergency fund') || lower.includes('safety net')) {
    const avgExpense = summary.totalExpenses || 25000;
    const targetFund = avgExpense * 6;
    return `🛡️ **Emergency Fund Strategy**\n\n` +
      `An emergency fund protects you against unexpected medical expenses, job gaps, or urgent home repairs without touching long-term investments.\n\n` +
      `• **Recommended Cushion**: 3 to 6 months of mandatory living expenses.\n` +
      `• **Estimated Monthly Needs**: ${formatINR(avgExpense)}\n` +
      `• **Ideal Target Safety Net**: **${formatINR(targetFund)}**\n` +
      `• **Where to Park**: Keep this in high-liquidity instruments like your **ICICI Emergency Savings** or liquid mutual funds!`;
  }

  if (lower.includes('compounding') || lower.includes('compound interest')) {
    return `🌱 **The Power of Compound Interest**\n\n` +
      `As Albert Einstein famously observed, _"Compound interest is the eighth wonder of the world. He who understands it, earns it; he who doesn't, pays it."_\n\n` +
      `• **Formula**: $$A = P \\left(1 + \\frac{r}{n}\\right)^{nt}$$\n` +
      `• **The Rule of 72**: To find how many years it takes to double your money, divide 72 by the annual return rate.\n` +
      `  - At 12% returns: $72 \\div 12 = 6$ years to double your wealth!\n\n` +
      `The earlier you start in life, the more your money works for you.`;
  }

  if (lower.includes('inflation')) {
    return `📉 **Understanding Inflation & Wealth Preservation**\n\n` +
      `Inflation is the steady increase in the prices of goods and services over time, reducing purchasing power.\n\n` +
      `• At an annual inflation rate of 6%, an item costing **₹1,000** today will cost **₹1,790** in 10 years.\n` +
      `• **The Solution**: Money kept idle in low-interest savings loses purchasing power. Liquid funds should beat inflation by investing across equity index funds, gold, and growth assets.`;
  }

  if (lower.includes('cibil') || lower.includes('credit score') || lower.includes('credit card')) {
    return `💳 **Credit Score (CIBIL) Best Practices**\n\n` +
      `A score above 750 grants access to the lowest home and personal loan interest rates.\n\n` +
      `1. **Credit Utilization**: Keep credit card usage under **30%** of your sanctioned limit.\n` +
      `2. **On-Time Payments**: Set up auto-debit for total credit card dues—never pay only the minimum balance.\n` +
      `3. **Avoid Hard Inquiries**: Don't apply for multiple cards or personal loans simultaneously.`;
  }

  // Savings Tips & Frugality
  if (
    lower.includes('save money') ||
    lower.includes('saving money') ||
    lower.includes('tips to save') ||
    lower.includes('how to save') ||
    lower.includes('cut expenses') ||
    lower.includes('reduce spending') ||
    lower.includes('frugal')
  ) {
    return `💰 **Top Strategic Tips to Save Money & Accelerate Surplus**\n\n` +
      `Based on your live ExpenseFlow financial profile:\n\n` +
      `1. **The 24-Hour Purchase Rule**: For any non-essential purchase above ₹1,000, wait 24 hours. 70% of impulse purchase urges disappear by the next morning.\n` +
      `2. **Audit Recurring Subscriptions**: Check gym memberships, streaming services, and app subscriptions. Cancel anything not used in the last 30 days.\n` +
      `3. **Pay Yourself First**: The moment your salary credits into your HDFC account, immediately transfer 20% to ICICI Emergency Savings before discretionary spending.\n` +
      `4. **Smart Dining & Food Management**: Cooking at home just 2 extra days per week typically saves ₹6,000–₹10,000 per month.\n` +
      `5. **Set Category Budgets**: Use ExpenseFlow's **Dynamic Budgets** tab to enforce hard caps on Dining, Shopping, and Entertainment.\n\n` +
      `_Current available liquidity is **${formatINR(summary.liquidBalance)}**. Every rupee preserved compounds into lasting freedom!_`;
  }

  // Indian Income Tax & Optimization
  if (lower.includes('tax') || lower.includes('80c') || lower.includes('income tax') || lower.includes('regime') || lower.includes('deduction')) {
    return `📋 **Indian Income Tax & Wealth Optimization**\n\n` +
      `• **New vs. Old Tax Regime**:\n` +
      `  - *New Regime*: Slabs are simpler with a rebate up to ₹7 Lakhs taxable income (effectively zero tax up to ₹7.75 Lakhs with standard deduction of ₹75,000).\n` +
      `  - *Old Regime*: Ideal if you claim heavy deductions (Section 80C up to ₹1.5L, HRA, 80D health insurance up to ₹25k/₹50k, home loan interest up to ₹2L under Section 24).\n` +
      `• **Top Section 80C Instruments**: ELSS Mutual Funds (3-year lock-in with highest compounding potential), PPF (15-year risk-free EEE tax exemption), and EPF.\n` +
      `• **Section 80CCD(1B)**: Additional ₹50,000 tax deduction over and above ₹1.5 Lakhs by investing in the National Pension System (NPS).`;
  }

  // Debt, Loans & EMIs
  if (lower.includes('debt') || lower.includes('loan') || lower.includes('emi') || lower.includes('snowball') || lower.includes('avalanche')) {
    return `🛡️ **Debt Elimination & EMI Strategy**\n\n` +
      `• **Debt Avalanche (Mathematically Optimal)**: Pay minimums on all obligations, but direct all surplus cash toward the debt with the *highest interest rate* (e.g. credit cards at 36-42% APR).\n` +
      `• **Debt Snowball (Psychological Momentum)**: Pay off the *smallest balance* first regardless of interest rate. Knocking out small loans fast gives psychological momentum.\n` +
      `• **Golden Rule**: Total non-mortgage EMIs should never exceed **30%** of your monthly net take-home salary.`;
  }

  // Retirement & FIRE
  if (lower.includes('retire') || lower.includes('retirement') || lower.includes('fire') || lower.includes('pension')) {
    return `🏖️ **Retirement Planning & FIRE (Financial Independence, Retire Early)**\n\n` +
      `• **The 25x Rule**: To retire comfortably, aim for an investment portfolio equivalent to **25 to 30 times** your annual living expenses.\n` +
      `• **4% Safe Withdrawal Rule**: In retirement, withdrawing 4% annually (adjusted for inflation) allows a portfolio to endure for 30+ years without exhaustion.\n` +
      `• **Key Pillars**: Continuous SIPs in equity index funds, EPF/PPF compounding, and standalone term + health insurance.`;
  }

  // Crypto, Gold & Real Estate
  if (lower.includes('gold') || lower.includes('crypto') || lower.includes('bitcoin') || lower.includes('real estate') || lower.includes('stocks')) {
    return `🪙 **Asset Allocation & Diversification Guide**\n\n` +
      `• **Equity / Stocks (60-70%)**: Main wealth generator. Index funds (Nifty 50, Nifty Next 50) provide 12-14% historical annualized returns.\n` +
      `• **Sovereign Gold Bonds (SGB) / Digital Gold (5-10%)**: Great hedge against inflation and currency depreciation.\n` +
      `• **Real Estate**: Steady cash flow and long-term capital appreciation, best approached once your liquid foundation is firmly built.\n` +
      `• **Crypto (0-5%)**: High risk speculative asset. Keep exposure minimal and strictly in blue-chips like BTC or ETH.`;
  }

  // About Zeeshan Ali & ExpenseFlow
  if (lower.includes('zeeshan') || lower.includes('za charity') || lower.includes('who built') || lower.includes('creator') || lower.includes('who made')) {
    return `🌟 **About ExpenseFlow & Zeeshan Ali's Vision**\n\n` +
      `ExpenseFlow is developed for **https://zeeshanali.org/** as a world-class financial command platform.\n\n` +
      `It combines real-time portfolio liquidity tracking, dynamic cash flow analytics, 3D interactive fintech visuals, and this AI voice copilot to bring total financial sovereignty, clarity, and momentum to every rupee you earn.`;
  }

  // 4. Mathematical Evaluations (e.g. "what is 25000 * 12", "15% of 85000")
  if (!lower.includes('rule')) {
    const pctMatch = lower.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
    if (pctMatch) {
      const p = parseFloat(pctMatch[1]);
      const b = parseFloat(pctMatch[2]);
      const res = (p / 100) * b;
      return `🧮 **Calculation Result:**\n\n**${p}% of ${formatINR(b)}** = **${formatINR(res)}**`;
    }

    const mathMatch = lower.match(/^(?:what is|calculate|evaluate)?\s*([0-9.,+\-*/^%()\s]{3,})$/i);
    if (mathMatch && /[+\-*/]/.test(mathMatch[1])) {
      try {
        let expr = mathMatch[1].replace(/,/g, '').trim();
        if (/^[0-9+\-*/().\s]+$/.test(expr)) {
          // eslint-disable-next-line no-eval
          const result = Function(`'use strict'; return (${expr})`)();
          if (typeof result === 'number' && !isNaN(result)) {
            return `🧮 **Calculation Result:**\n\n\`${expr}\` = **${result.toLocaleString('en-IN')}**`;
          }
        }
      } catch (e) {
        // Ignore evaluation errors
      }
    }
  }

  // 5. Questions about User's Own Data (Recent transactions, largest income, etc.)
  if (lower.includes('last transaction') || lower.includes('recent payment') || lower.includes('latest transaction')) {
    const latest = txs[0];
    if (latest) {
      return `🕒 **Most Recent Transaction:**\n\n` +
        `• **Type**: ${latest.type === 'income' ? '🟢 Income' : '🔴 Expense'}\n` +
        `• **Amount**: **${formatINR(latest.amount)}**\n` +
        `• **Category**: **${latest.category}**\n` +
        `• **Note**: _"${latest.note || 'No description'}"_\n` +
        `• **Date**: ${new Date(latest.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }
    return `No transactions logged yet! Tell me to *"Add ₹500 for dinner"* to create your first record.`;
  }

  if (lower.includes('all account') || lower.includes('my accounts') || lower.includes('which accounts')) {
    const list = accounts
      .map((a) => `• **${a.name}**: ${formatINR(a.balance || a.initialBalance || 0)} (${a.type.replace('_', ' ')})`)
      .join('\n');
    return `🏦 **Your Account Repository (${accounts.length} active):**\n\n${list}\n\n• **Consolidated Net Liquidity**: **${formatINR(summary.liquidBalance)}**`;
  }

  // 6. Universal General Knowledge & Intelligent Assistant Fallback
  return `💡 **FlowAI Intelligence Analysis**\n\n` +
    `Regarding **"${userMessage}"**:\n\n` +
    `Here is my perspective and strategic recommendation:\n` +
    `• **Key Insight**: Building lasting financial momentum begins with total transparency. In your personal portfolio, you currently hold **${formatINR(summary.liquidBalance)}** in Net Available Liquidity across ${accounts.length} active reserve accounts.\n` +
    `• **Strategic Guidance**: Maintain strict adherence to your monthly savings rate, keep high-interest liabilities at zero, and direct surplus capital into automated compounding investments.\n` +
    `• **Available Commands**: You can ask me to log expenses, inspect spending on any date, break down your category outflows, or evaluate whether a purchase fits your budget.\n\n` +
    `_How else can I assist your financial journey today?_`;
};

const processUserMessage = async (userId, userMessage) => {
  const lower = userMessage.toLowerCase().trim();

  // 1. ACTION COMMAND: Add / Create Transaction
  const txCommand = parseTransactionCommand(userMessage);
  if (txCommand) {
    try {
      const created = await transactionService.create(userId, {
        type: txCommand.type,
        amount: txCommand.amount,
        category: txCommand.category,
        note: txCommand.note,
        date: new Date().toISOString(),
      });

      const summary = await analyticsService.getSummary(userId);

      return {
        reply: `⚡ **Action Executed Successfully!**\n\nI have recorded this transaction in your financial ledger:\n\n` +
          `• **Type**: ${txCommand.type === 'income' ? '🟢 Income (Credit)' : '🔴 Expense (Debit)'}\n` +
          `• **Amount**: **${formatINR(txCommand.amount)}**\n` +
          `• **Category**: **${txCommand.category}**\n` +
          `• **Note**: _"${txCommand.note}"_\n` +
          `• **Account**: ${created.account?.name || 'Primary Liquid Reserve'}\n\n` +
          `Your updated **Net Available Liquidity** is **${formatINR(summary.liquidBalance)}**.`,
        actionTaken: {
          type: 'TRANSACTION_CREATED',
          transaction: created,
        },
      };
    } catch (err) {
      return {
        reply: `⚠️ I tried to create that transaction, but encountered an error: ${err.message}. Please try again.`,
      };
    }
  }

  // 2. QUERY: Liquidity, Net Worth, Balances
  if (
    lower.includes('liquidity') ||
    lower.includes('available liquid') ||
    lower.includes('net worth') ||
    lower.includes('balance') ||
    lower.includes('how much money') ||
    lower.includes('total funds')
  ) {
    const summary = await analyticsService.getSummary(userId);
    const accounts = await Account.find({ user: userId });

    let accountBreakdown = accounts
      .map((acc) => `• **${acc.name}**: ${formatINR(acc.balance || acc.initialBalance || 0)} (${acc.type.replace('_', ' ')})`)
      .join('\n');

    return {
      reply: `💳 **Real-Time Liquidity & Asset Portfolio**\n\n` +
        `• **Net Available Liquidity**: **${formatINR(summary.liquidBalance)}**\n` +
        `• **Consolidated Net Worth**: **${formatINR(summary.totalBalance)}**\n` +
        `• **Bank Deposits**: ${formatINR(summary.bankLiquidity || 0)}\n` +
        `• **Cash & Wallets**: ${formatINR(summary.cashLiquidity || 0)}\n\n` +
        `**Account Breakdown (${accounts.length} active):**\n${accountBreakdown || '• No specific bank accounts linked yet.'}\n\n` +
        `💡 _Tip: You can ask me to log new expenses or check spending for any day or month!_`,
    };
  }

  // 3. QUERY: Budgets & Spending Limits
  if (lower.includes('budget') || lower.includes('limit') || lower.includes('threshold') || lower.includes('exceed')) {
    const now = new Date();
    const budgets = await Budget.find({ user: userId, month: now.getMonth() + 1, year: now.getFullYear() });

    if (budgets.length === 0) {
      return {
        reply: `📊 **Active Budget Status**\n\nYou currently have no monthly budget limits defined for this month. You can set category budgets on the **Dynamic Budgets** page to prevent overspending!`,
      };
    }

    const budgetLines = [];
    for (const b of budgets) {
      const match = {
        user: new mongoose.Types.ObjectId(userId),
        type: 'expense',
        date: {
          $gte: new Date(Date.UTC(b.year, b.month - 1, 1, 0, 0, 0)),
          $lte: new Date(Date.UTC(b.year, b.month, 0, 23, 59, 59, 999)),
        },
      };
      if (b.category !== 'overall') {
        match.category = b.category;
      }

      const spentAgg = await Transaction.aggregate([
        { $match: match },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);
      const spent = spentAgg[0]?.total || 0;
      const remaining = Math.max(0, b.amount - spent);
      const pct = ((spent / b.amount) * 100).toFixed(0);
      const statusIcon = pct >= 100 ? '🚨' : pct >= 75 ? '⚠️' : '✅';

      budgetLines.push(
        `• ${statusIcon} **${b.category.toUpperCase()}**: Cap ${formatINR(b.amount)} | Spent ${formatINR(spent)} (${pct}%) | Remaining: **${formatINR(remaining)}**`
      );
    }

    return {
      reply: `📊 **Current Budget Health Report**\n\n` +
        budgetLines.join('\n') +
        `\n\n_Keep outflows below 80% of budget caps to maintain healthy surplus momentum._`,
    };
  }

  // 4. QUERY: Specific Date or Month Spending
  const latestTx = await Transaction.findOne({ user: userId }).sort({ date: -1 });
  const dateRange = parseDateQuery(userMessage, latestTx?.date);
  if (dateRange) {
    const match = {
      user: new mongoose.Types.ObjectId(userId),
      date: { $gte: dateRange.start, $lte: dateRange.end },
    };

    const categories = ['food', 'bills', 'travel', 'shopping', 'entertainment', 'health', 'housing', 'education', 'salary', 'freelance'];
    const matchedCategory = categories.find((c) => lower.includes(c));
    if (matchedCategory) {
      match.category = new RegExp(`^${matchedCategory}$`, 'i');
    }

    const txs = await Transaction.find(match).sort({ date: -1 });

    const totalExpense = txs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    const totalIncome = txs
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    const categoryTotals = {};
    txs
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      });

    const categoryBreakdown = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, amt]) => `  • **${cat}**: ${formatINR(amt)}`)
      .join('\n');

    let reply = `📅 **Financial Report for ${dateRange.label}**\n\n`;

    if (txs.length === 0) {
      reply += `No transactions were recorded on or during ${dateRange.label}. Total spent: **₹0.00**.\n\n` +
               `You can tell me to _"Add expense of ₹500 for lunch"_ and I'll record it for you right now!`;
    } else {
      reply += `• **Total Spending (Outflow)**: **${formatINR(totalExpense)}**\n`;
      if (totalIncome > 0) {
        reply += `• **Total Income (Inflow)**: **${formatINR(totalIncome)}**\n`;
        reply += `• **Net Balance for Period**: **${formatINR(totalIncome - totalExpense)}**\n`;
      }
      reply += `• **Transaction Count**: ${txs.length} entries\n\n`;

      if (categoryBreakdown) {
        reply += `**Category Outflow Breakdown:**\n${categoryBreakdown}\n\n`;
      }

      reply += `**Itemized Entries:**\n`;
      txs.slice(0, 8).forEach((t) => {
        const sign = t.type === 'income' ? '+ ' : '- ';
        reply += `• \`${sign}${formatINR(t.amount)}\` — **${t.category}**${t.note ? ` (_${t.note}_)` : ''}\n`;
      });

      if (txs.length > 8) {
        reply += `_...and ${txs.length - 8} additional transactions in this range._\n`;
      }
    }

    return {
      reply,
      data: {
        dateRange: dateRange.label,
        totalExpense,
        totalIncome,
        transactionCount: txs.length,
      },
    };
  }

  // 4b. Category-specific spending query (without specific date)
  const categoriesList = ['food', 'bills', 'travel', 'shopping', 'entertainment', 'health', 'housing', 'education', 'salary', 'freelance'];
  const matchedCat = categoriesList.find((c) => lower.includes(c));
  if ((lower.includes('spent') || lower.includes('expense') || lower.includes('cost') || lower.includes('how much')) && matchedCat) {
    const catTxs = await Transaction.find({
      user: new mongoose.Types.ObjectId(userId),
      type: 'expense',
      category: new RegExp(`^${matchedCat}$`, 'i'),
    }).sort({ date: -1 });

    const totalCatExpense = catTxs.reduce((sum, t) => sum + (t.amount || 0), 0);
    const catLabel = matchedCat.charAt(0).toUpperCase() + matchedCat.slice(1);

    let reply = `🍽️ **Spending Ledger for ${catLabel}**\n\n` +
      `• **Total ${catLabel} Outflow**: **${formatINR(totalCatExpense)}**\n` +
      `• **Transaction Count**: ${catTxs.length} recorded entries\n\n`;

    if (catTxs.length > 0) {
      reply += `**Recent ${catLabel} Transactions:**\n`;
      catTxs.slice(0, 5).forEach((t) => {
        const d = new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        reply += `• \`- ${formatINR(t.amount)}\` on ${d}${t.note ? ` (_${t.note}_)` : ''}\n`;
      });
    } else {
      reply += `No expenses recorded under ${catLabel} yet!`;
    }

    return { reply };
  }

  // 4c. General "How much did I spend" without date or category
  if ((lower.includes('how much') && (lower.includes('spent') || lower.includes('spend'))) || lower.includes('total spending')) {
    const summary = await analyticsService.getSummary(userId);
    return {
      reply: `💸 **Consolidated Spending Summary**\n\n` +
        `• **Total Expenses**: **${formatINR(summary.totalExpenses)}**\n` +
        `• **Total Income Received**: **${formatINR(summary.totalIncome)}**\n` +
        `• **Retained Surplus**: **${formatINR(summary.netSavings)}**\n` +
        `• **Current Available Liquidity**: **${formatINR(summary.liquidBalance)}**\n\n` +
        `Ask me for specific dates e.g. _"How much spent in November?"_ or _"How much spent on 30 Nov 2026?"_ for itemized breakdowns!`,
    };
  }

  // 5. QUERY: General Spending Analysis
  if (
    lower.includes('how much spent') ||
    lower.includes('total spending') ||
    lower.includes('my expenses') ||
    lower.includes('where did my money go') ||
    lower.includes('biggest expense')
  ) {
    const summary = await analyticsService.getSummary(userId);
    const topCategories = await Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId), type: 'expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $limit: 5 },
    ]);

    const breakdown = topCategories
      .map((c, i) => `${i + 1}. **${c._id}**: ${formatINR(c.total)} (${c.count} txns)`)
      .join('\n');

    return {
      reply: `💸 **Cumulative Spending Analysis**\n\n` +
        `• **Total Expenses to Date**: **${formatINR(summary.totalExpenses)}**\n` +
        `• **Total Inflow Received**: **${formatINR(summary.totalIncome)}**\n` +
        `• **Retained Surplus**: **${formatINR(summary.netSavings)}**\n\n` +
        `**Top Outflow Categories:**\n${breakdown || '• No expenses recorded yet.'}\n\n` +
        `You can ask: _"How much did I spend in November?"_ or _"How much did I spend yesterday?"_ for specific date breakdowns!`,
    };
  }

  // 6. Gather telemetry context for Universal Intelligence / LLM
  const [summary, accounts, txs, user] = await Promise.all([
    analyticsService.getSummary(userId),
    Account.find({ user: userId }),
    Transaction.find({ user: userId }).sort({ date: -1 }).limit(10),
    User.findById(userId).select('name email currency'),
  ]);

  const financialContext = {
    userName: user?.name || 'User',
    currentDate: new Date().toISOString(),
    totalBalance: summary.totalBalance,
    liquidBalance: summary.liquidBalance,
    totalIncome: summary.totalIncome,
    totalExpenses: summary.totalExpenses,
    accounts: accounts.map((a) => ({ name: a.name, type: a.type, balance: a.balance || a.initialBalance || 0 })),
    recentTransactions: txs.map((t) => ({ type: t.type, amount: t.amount, category: t.category, note: t.note, date: t.date })),
  };

  // 7. Try Gemini LLM for open-ended generative answer
  const geminiReply = await askGemini(userMessage, financialContext);
  if (geminiReply) {
    return { reply: geminiReply };
  }

  // 8. If Gemini is not configured, run our comprehensive Universal Intelligence Core
  const universalReply = await generateUniversalAnswer(userId, userMessage, lower, summary, accounts, txs);
  return { reply: universalReply };
};

module.exports = {
  processUserMessage,
  parseDateQuery,
  parseTransactionCommand,
};
