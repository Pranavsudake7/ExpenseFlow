# ExpenseFlow — Modern Full-Stack MERN Personal Finance & Expense Tracker

ExpenseFlow is a production-quality, full-stack personal finance web application built using the MERN stack (MongoDB, Express.js, React.js, Node.js). Designed with a premium fintech SaaS aesthetic, ExpenseFlow empowers users to gain complete clarity over their cash flow, track expenses and income across multiple accounts, set intelligent monthly budgets with automated threshold warnings, plan recurring expenses, and achieve long-term savings goals.

Every financial metric, chart, and transaction list is driven by real-time MongoDB aggregations and strict user data isolation.

---

## Key Features

- **Authentication & Security**
  - Secure registration & login with JWT authentication stored in `HttpOnly`, `SameSite=Lax` cookies (and Bearer header support).
  - Password hashing with `bcryptjs` (salt rounds: 10).
  - Rate limiting on authentication endpoints to prevent brute-force attacks (`express-rate-limit`).
  - Security headers using `helmet` and strict CORS allowlists.
  - Multi-user data isolation: All database queries are explicitly scoped to the authenticated user ID (`{ user: req.user.id }`).

- **Dashboard & Overview**
  - Real-time KPI summary cards: Total Balance, Total Income, Total Expenses, and Net Savings.
  - Dynamic Income vs. Expenses comparison bar chart and spending trends over time.
  - Interactive Donut chart displaying category-wise expense distributions with dynamic legend.
  - Quick multi-account balances overview.
  - Budget warning alerts (triggers at 75%, 90%, and 100%+ threshold utilization).
  - Quick "Add Transaction" action modal.

- **Transaction Management**
  - Full CRUD operations with support for income and expense transaction types.
  - Dynamically filtered categories based on transaction type.
  - Account selection with balance recalculations.
  - Backend pagination, multi-field sorting, and combined server-side filters (type, category, account, date range, amount range, and keyword search).
  - One-click CSV Export respecting active server filters.

- **Accounts & Wallets**
  - Multi-account support: Cash, Bank Accounts, Credit Cards, Wallets, and Savings.
  - Automatic balance derivation: `Account Balance = Initial Balance + Income - Expenses`.
  - Combined net balance across all active accounts.
  - Safe deletion safeguards (prevents deleting accounts with associated transactions).

- **Budget Management**
  - Monthly budget tracking for overall spending and individual expense categories.
  - Month/Year navigator.
  - Visual progress bars with color-coded warning thresholds (50% Safe, 75% Moderate, 90% Warning, 100%+ Exceeded).
  - Duplicate budget prevention for the same category, month, and year.

- **Recurring Transactions**
  - Scheduled automated tracking for daily, weekly, monthly, and yearly recurring expenses and income.
  - Automated backend execution engine powered by `node-cron` with idempotency safeguards to prevent duplicate transactions.
  - Active/Inactive toggle and smart next-date projection with month-end date correction.

- **Savings Goals**
  - Target-oriented savings tracker (Emergency Fund, Vacation, New Laptop, etc.).
  - Real-time progress percentage: `(Current Amount / Target Amount) * 100`.
  - "Add Funds" modal to contribute directly toward targets.
  - Days remaining and target date calculations.

- **Custom Categories & Personalization**
  - Full management of custom income and expense categories in addition to standard financial categories.
  - Theme toggle: Seamless Dark Mode and Light Mode support with persistent state.

---

## Technology Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS with custom fintech palette and dark mode
- **State Management**: React Context API (`AuthContext`, `ThemeContext`)
- **Routing**: React Router DOM v6 with protected route layouts
- **Charts & Visualizations**: Recharts
- **Forms & Validation**: React Hook Form with Zod resolvers
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **HTTP Client**: Axios with centralized error and auth interceptors
- **Testing**: Vitest & React Testing Library (JSDOM environment)

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js (MVC Architecture)
- **Database**: MongoDB Atlas with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs
- **Request Validation**: Zod schema validation middleware
- **Security**: Helmet, express-rate-limit, cors, cookie-parser
- **Scheduler**: node-cron for automated recurring transactions
- **Logging**: Morgan
- **Testing**: Jest & Supertest with in-memory MongoDB (`mongodb-memory-server`)

---

## Architecture & Project Structure

```
expenseflow/
├── client/                     # Frontend React + Vite Application
│   ├── public/                 # Static assets & icons
│   ├── src/
│   │   ├── assets/             # Images and styles
│   │   ├── components/
│   │   │   ├── accounts/       # AccountCard, AccountForm
│   │   │   ├── budgets/        # BudgetCard, BudgetForm
│   │   │   ├── common/         # Modal, ConfirmDialog, Skeletons, StatsCard, Pagination, etc.
│   │   │   ├── dashboard/      # RecentTransactions, IncomeExpenseChart, CategoryChart, AccountOverview
│   │   │   ├── goals/          # GoalCard, GoalForm, AddFundsForm
│   │   │   ├── layout/         # DashboardLayout, Sidebar, Header
│   │   │   ├── recurring/      # RecurringCard, RecurringForm
│   │   │   └── transactions/   # TransactionList, TransactionForm, TransactionFilters
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/              # Dashboard, Transactions, Analytics, Accounts, Budgets, Recurring, Goals, Settings, Login, Register, NotFound
│   │   ├── routes/             # ProtectedRoute
│   │   ├── services/           # Centralized Axios API services
│   │   ├── utils/              # Formats, helpers, constants
│   │   ├── App.jsx             # Main router
│   │   ├── index.css           # Tailwind design tokens
│   │   └── main.jsx            # Application entry
│   ├── tests/                  # Frontend component tests
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vercel.json             # Vercel SPA routing rewrite
│   └── vite.config.js
│
├── server/                     # Backend Express REST API
│   ├── config/                 # Database configuration (db.js)
│   ├── controllers/            # Route controllers (MVC architecture)
│   ├── middleware/             # Auth JWT guard, ErrorHandler, RateLimiter
│   ├── models/                 # Mongoose schemas (User, Transaction, Account, Budget, Recurring, Goal, Category)
│   ├── routes/                 # Express route definitions
│   ├── services/               # Business logic, aggregations, recurring scheduler
│   ├── utils/                  # Response formatters, catchAsync
│   ├── validators/             # Zod validation schemas
│   ├── tests/                  # Jest integration & security tests
│   ├── app.js                  # Express application setup
│   ├── server.js               # Server listener & cron bootstrapper
│   ├── package.json
│   └── render.yaml             # Render deployment configuration
│
├── README.md
└── .gitignore
```

---

## Database Schemas

1. **User**: Name, unique lowercase email, bcrypt-hashed password (excluded by default from queries), currency preference, timestamps.
2. **Account**: User ref, name, type (`cash`, `bank_account`, `credit_card`, `wallet`, `savings`), initial balance, description, timestamps. Unique per user + name.
3. **Transaction**: User ref, type (`income`, `expense`), amount (positive number), category, account ref, note, date, recurring metadata, timestamps. Compound indexes on `{ user: 1, date: -1 }`, `{ user: 1, category: 1 }`, and `{ user: 1, account: 1 }`.
4. **Budget**: User ref, category (`overall` or specific name), amount, month (1–12), year, timestamps. Unique compound index on `{ user: 1, category: 1, month: 1, year: 1 }`.
5. **RecurringTransaction**: User ref, type, amount, category, account ref, note, frequency (`daily`, `weekly`, `monthly`, `yearly`), startDate, endDate, nextDate (indexed), lastProcessed, isActive, timestamps.
6. **SavingsGoal**: User ref, name, targetAmount, currentAmount, targetDate, description, timestamps.
7. **Category**: User ref, name, type (`income`, `expense`), icon, timestamps. Unique per user + name + type.

---

## API Endpoints Reference

All endpoints (except public authentication routes and health checks) require an authenticated JWT session passed via `token` cookie or `Authorization: Bearer <token>` header.

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user account | Public (Rate Limited) |
| `POST` | `/api/auth/login` | Login user and issue JWT cookie | Public (Rate Limited) |
| `POST` | `/api/auth/request-otp` | Send 6-digit login OTP via email | Public (Rate Limited) |
| `POST` | `/api/auth/verify-otp` | Verify 6-digit OTP and issue JWT cookie | Public (Rate Limited) |
| `POST` | `/api/auth/logout` | Clear authentication cookie | Public |
| `GET` | `/api/auth/me` | Fetch currently authenticated user | Yes |
| `GET` | `/api/health` | Health check probe | Public |
| `GET` | `/api/transactions` | List user transactions with filters & pagination | Yes |
| `POST` | `/api/transactions` | Create a new transaction | Yes |
| `GET` | `/api/transactions/export` | Export filtered transactions to CSV | Yes |
| `GET` | `/api/transactions/:id` | Get single transaction | Yes |
| `PUT` | `/api/transactions/:id` | Update transaction | Yes |
| `DELETE` | `/api/transactions/:id` | Delete transaction | Yes |
| `GET` | `/api/accounts` | Get all user accounts with calculated balances | Yes |
| `POST` | `/api/accounts` | Create new account/wallet | Yes |
| `PUT` | `/api/accounts/:id` | Update account | Yes |
| `DELETE` | `/api/accounts/:id` | Delete account (safely verified) | Yes |
| `GET` | `/api/budgets` | Get user budgets for month/year | Yes |
| `GET` | `/api/budgets/progress` | Get budget spending progress & warnings | Yes |
| `POST` | `/api/budgets` | Set new budget limit | Yes |
| `PUT` | `/api/budgets/:id` | Update budget amount | Yes |
| `DELETE` | `/api/budgets/:id` | Delete budget limit | Yes |
| `GET` | `/api/analytics/summary` | Get total income, expenses, and net savings | Yes |
| `GET` | `/api/analytics/trends` | Get monthly spending & income trends over time | Yes |
| `GET` | `/api/analytics/categories` | Get category breakdown with percentages | Yes |
| `GET` | `/api/analytics/accounts` | Get account-wise balance overview | Yes |
| `GET` | `/api/recurring` | List all recurring transaction schedules | Yes |
| `POST` | `/api/recurring` | Create new recurring transaction schedule | Yes |
| `PUT` | `/api/recurring/:id` | Update recurring schedule | Yes |
| `DELETE` | `/api/recurring/:id` | Delete recurring schedule | Yes |
| `GET` | `/api/goals` | List all savings goals with progress | Yes |
| `POST` | `/api/goals` | Create a new savings goal | Yes |
| `PUT` | `/api/goals/:id` | Update savings goal | Yes |
| `DELETE` | `/api/goals/:id` | Delete savings goal | Yes |
| `POST` | `/api/goals/:id/fund` | Add money toward savings goal | Yes |
| `GET` | `/api/categories` | List default + user custom categories | Yes |
| `POST` | `/api/categories` | Create custom category | Yes |
| `DELETE` | `/api/categories/:id` | Delete custom category | Yes |
| `POST` | `/api/ai/chat` | Query FlowAI financial & general copilot | Yes |

---

## Local Setup & Installation

### Prerequisites
- Node.js v18.0.0 or higher
- npm v9.0.0 or higher
- MongoDB Atlas cluster or local MongoDB instance

### 1. Clone & Navigate
```bash
git clone <repository_url>
cd expenseflow
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in `server/`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expenseflow?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_min_32_characters
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false
```

Start backend development server:
```bash
npm run dev
# or npm start
```
The server will start on `http://localhost:5000` and automatically initialize the `node-cron` recurring scheduler.

### 3. Frontend Setup
In a new terminal:
```bash
cd client
npm install
```

Create a `.env` file in `client/`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## Running Automated Tests

### Backend Tests (Jest & Supertest)
```bash
cd server
npm test
```
The backend tests cover:
- Authentication flow (registration, duplicate protection, login, password checks, token expiry, invalid token rejections).
- Full transaction CRUD, server-side pagination, sorting, and multi-parameter filtering.
- **Critical Multi-User Security & Isolation**: Verifies that User A cannot read, update, delete, or list User B's transactions or accounts under any circumstances.

### Frontend Tests (Vitest & React Testing Library)
```bash
cd client
npm test
```
The frontend tests verify:
- Login page rendering and Zod validation checks on email format and required password fields.
- TransactionForm input validation, category options, and clean submission.
- TransactionList desktop and mobile rendering, empty states, and interactive action callbacks.

---

## Production Deployment Guide

### Frontend on Vercel
1. Link your GitHub repository to [Vercel](https://vercel.com).
2. Set **Root Directory** to `client`.
3. Framework Preset: **Vite**.
4. Configure Environment Variable:
   - `VITE_API_URL`: URL of your deployed backend (e.g. `https://expenseflow-api.onrender.com/api`).
5. Build Command: `npm run build`.
6. Output Directory: `dist`.
7. `vercel.json` is already included to handle SPA client-side routing fallback.

### Backend on Render
1. Create a new **Web Service** on [Render](https://render.com).
2. Set **Root Directory** to `server`.
3. Environment: **Node**.
4. Build Command: `npm install`.
5. Start Command: `npm start`.
6. Health Check Path: `/api/health`.
7. Set Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `MONGODB_URI`: Your MongoDB Atlas production connection URI
   - `JWT_SECRET`: A strong, randomly generated secret
   - `JWT_EXPIRES_IN`: `1d`
   - `CLIENT_URL`: Your deployed frontend URL (e.g., `https://expenseflow.vercel.app`)
   - `COOKIE_SECURE`: `true`
   - `GEMINI_API_KEY`: *(Optional)* Google Gemini API key for FlowAI generative Q&A
   - `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`: *(Optional)* Brevo transactional email credentials for 6-digit OTP delivery

---

## Known Limitations

- **File Attachments**: The current implementation accepts receipt URLs. For complete direct image file uploads, integrating an object storage provider like Cloudinary or AWS S3 is recommended.
- **Bank Feeds Sync**: Direct banking API integrations (e.g., Plaid) are not included; transactions are recorded manually or via recurring schedules.
