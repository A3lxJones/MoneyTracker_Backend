# MoneyTracker Backend

A personal finance tracking application backend that allows you to manage accounts, track transactions, and visualize spending patterns with cumulative savings reports.

## 🎯 Overview

**Single-user personal finance tracker** built with:
- **Backend**: Express + TypeScript
- **Frontend**: Angular + TypeScript  
- **Database**: PostgreSQL (remote)
- **Authentication**: Simple JWT-based login

## ✨ Core Features

- 💰 **Multiple Accounts** - Checking, savings, investment, cash, etc.
- 📊 **Transaction Tracking** - Income and expense management
- 📈 **Spending Analytics** - Charts showing where your money goes
- 📋 **Cumulative Reports** - Monthly spreadsheets with running totals
- 📤 **Data Export** - CSV/Excel exports of transactions and reports
- 🔒 **Secure** - Password protected, data only visible to you

## 📁 Project Structure

```
src/
├── config/
│   ├── database.ts          # PostgreSQL connection
│   ├── auth.ts              # JWT setup
│   └── env.ts               # Environment variables
├── middleware/
│   ├── auth.middleware.ts    # JWT verification
│   ├── errorHandler.ts       # Error handling
│   └── validator.ts          # Input validation
├── routes/
│   ├── auth.routes.ts        # Login/logout
│   ├── accounts.routes.ts    # Account management
│   ├── transactions.routes.ts # Add/view transactions
│   ├── categories.routes.ts  # Category management
│   └── reports.routes.ts     # Analytics & summaries
├── controllers/              # Request handlers
├── services/                 # Business logic
├── models/                   # Data models
├── types/                    # TypeScript interfaces
└── app.ts                    # Express setup
```

## 🗄️ Database Schema

### Simplified for Single User

**Accounts** - Your different money places
```sql
CREATE TABLE accounts (
  id UUID PRIMARY KEY,
  name VARCHAR(255),           -- e.g., "Checking", "Savings"
  type VARCHAR(50),            -- account type
  balance DECIMAL(15,2),       -- current balance
  currency VARCHAR(3),         -- USD, EUR, etc.
  description TEXT,
  is_active BOOLEAN,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**Categories** - Expense/income types
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY,
  name VARCHAR(100),           -- e.g., "Groceries", "Salary"
  type VARCHAR(20),            -- 'expense' or 'income'
  color VARCHAR(7),            -- for charts
  icon VARCHAR(50)             -- for UI
);
```

**Transactions** - Individual income/expense records
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY,
  account_id UUID REFERENCES accounts,
  category_id UUID REFERENCES categories,
  amount DECIMAL(15,2),
  type VARCHAR(20),            -- 'income' or 'expense'
  description VARCHAR(500),
  transaction_date DATE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**Monthly Reports** - Accumulated data for spreadsheets
```sql
CREATE TABLE monthly_reports (
  id UUID PRIMARY KEY,
  month_year VARCHAR(7),       -- 'YYYY-MM'
  total_income DECIMAL(15,2),
  total_expenses DECIMAL(15,2),
  net_savings DECIMAL(15,2),
  account_balances JSONB,      -- snapshot of all balances
  created_at TIMESTAMP
);
```

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register         - Create account
POST   /api/auth/login            - Login
POST   /api/auth/logout           - Logout
GET    /api/auth/me               - Current user
POST   /api/auth/change-password  - Update password
```

### Accounts
```
GET    /api/accounts              - List all accounts
POST   /api/accounts              - Create account
PUT    /api/accounts/:id          - Update account
DELETE /api/accounts/:id          - Delete account
```

### Transactions
```
GET    /api/transactions          - List transactions (with filters)
POST   /api/transactions          - Add transaction
PUT    /api/transactions/:id      - Edit transaction
DELETE /api/transactions/:id      - Delete transaction
GET    /api/transactions/export   - Export as CSV/Excel
```

### Categories
```
GET    /api/categories            - List categories
POST   /api/categories            - Create category
PUT    /api/categories/:id        - Update category
DELETE /api/categories/:id        - Delete category
```

### Reports & Analytics
```
GET    /api/reports/summary       - Dashboard (total balance, monthly overview)
GET    /api/reports/spending      - Spending by category
GET    /api/reports/trends        - Spending trends over time
GET    /api/reports/monthly       - Monthly accumulation report
GET    /api/reports/savings       - Cumulative savings by account
```

## 🔐 Security

- ✅ Password hashing with bcrypt
- ✅ JWT token-based authentication
- ✅ HTTPS/TLS encryption
- ✅ Input validation & sanitization
- ✅ SQL injection prevention
- ✅ CORS configuration
- ✅ Secure HTTP-only cookies

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL (local or remote)
- npm

### Installation

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your PostgreSQL credentials
# DATABASE_URL=postgresql://username:password@localhost:5432/moneytracker

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

### Environment Variables

```
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/moneytracker
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRY=7d
```

## 📦 Dependencies

**Core**
```json
"express": "^4.x",
"typescript": "^5.x",
"pg": "^8.x",
"dotenv": "^16.x",
"jsonwebtoken": "^9.x",
"bcrypt": "^5.x"
```

**Validation**
```json
"joi": "^17.x",
"helmet": "^7.x",
"cors": "^2.x"
```

**Utilities**
```json
"winston": "^3.x",
"express-async-errors": "^3.x"
```

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run with coverage
npm test -- --coverage

# Run integration tests
npm run test:integration
```

## 🏗️ Build & Deploy

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

## 📊 Data Accumulation

The backend automatically accumulates financial data:

1. **Monthly Reports** - Generated automatically on 1st of each month
2. **Cumulative Calculations** - Running totals for savings and spending
3. **Account Balances** - Snapshots for historical comparison
4. **Export Capability** - CSV/Excel with all historical data

## 🛠️ Development

```bash
# Watch mode
npm run dev

# Format code
npm run format

# Lint
npm run lint

# Type check
npm run type-check
```

## 📝 Implementation Phases

### Phase 1: Setup & Database
- Initialize Express project with TypeScript
- Configure PostgreSQL connection
- Create database schema and migrations
- Setup environment and config files

### Phase 2: Authentication
- Register/login endpoints
- JWT token generation and verification
- Password hashing
- Session management

### Phase 3: Core Features
- Account CRUD operations
- Transaction logging
- Category management
- Data validation

### Phase 4: Analytics
- Dashboard summary
- Spending reports by category
- Spending trends
- Monthly accumulation
- Cumulative savings

### Phase 5: Data Export
- CSV export for transactions
- Excel export with multiple sheets
- Date filtering for exports

### Phase 6: Polish & Security
- Error handling
- Input validation
- HTTPS configuration
- Testing
- Documentation

## 🔒 Privacy

All your financial data is:
- ✅ Stored only on your PostgreSQL database
- ✅ Protected by password authentication
- ✅ Encrypted in transit (HTTPS)
- ✅ Not shared with anyone
- ✅ Only accessible to you

## 📚 Resources

- [Express Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [JWT Documentation](https://jwt.io/)

## 📄 License

Private project

## 👤 Author

Personal Finance Tracker - Single User Edition