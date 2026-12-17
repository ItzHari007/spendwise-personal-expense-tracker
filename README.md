# SpendWise - Personal Expense Tracker

A full-stack MERN web application to record income and expenses, organise them by category, and understand spending through a dashboard and analytics.

## Problem Statement

People often lose track of where their money goes. Spreadsheets and paper notes are easy to forget and hard to analyse.

## Proposed Solution

SpendWise gives each user a private account where they can record transactions, search and filter them, and see automatically calculated totals and charts based on their saved data.

## Features

- Register and log in (JWT authentication, bcrypt password hashing)
- Each user sees only their own data
- Add, edit and delete income and expense transactions (delete asks for confirmation)
- Search by title or description; filter by type, category and date range
- Dashboard: total income, expenses, balance, this month's figures, recent transactions
- Charts: monthly income vs expenses, expenses by category
- Analytics: savings rate, top category, average monthly spend, category breakdown
- Frontend and backend validation with clear error messages
- Loading, empty and error states
- Responsive layout (desktop, tablet, mobile)
- Currency: INR (₹)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, Recharts, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Testing | Jest, Supertest, Postman |
| Tools | VS Code, Code0 extension, Git, GitHub |

## Architecture

```
React (client) -> Axios -> Express routes -> Controllers -> Mongoose models -> MongoDB Atlas
                                  |
                      auth middleware (JWT) + error handler
```

Totals and charts are **calculated from stored transactions** with MongoDB aggregation on every request. They are never stored separately.

## Folder Structure

```
spendwise/
  client/
    src/
      components/   reusable UI pieces
      context/      authentication state
      hooks/        custom hooks (useDebounce)
      pages/        screens
      services/     Axios API calls
      utils/        formatters, constants
  server/
    config/         database connection
    controllers/    request logic
    middleware/     auth, error handling, ID validation
    models/         Mongoose schemas
    routes/         URL mapping
    tests/          Jest and Supertest tests
    app.js          Express app
    server.js       starts the server
  docs/             screenshots, test report, Code0 log
```

## Database Design

**users:** name, email (unique), password (hashed), createdAt, updatedAt

**transactions:** user (reference), title, amount (greater than 0), type (income/expense), category, date, description (optional), createdAt, updatedAt

## API Documentation

All routes except `/api/auth/register`, `/api/auth/login` and `/api/health` require the header `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in, returns token |
| GET | /api/auth/me | Current user |
| GET | /api/transactions | List (query: search, type, category, startDate, endDate, limit) |
| GET | /api/transactions/:id | One transaction |
| POST | /api/transactions | Create |
| PUT | /api/transactions/:id | Update |
| DELETE | /api/transactions/:id | Delete |
| GET | /api/dashboard/summary | Totals and this month's figures |
| GET | /api/dashboard/analytics | Monthly and category data |
| GET | /api/health | Health check |

Responses use `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.

## Installation

Prerequisites: Node.js 18+, npm, Git, a MongoDB Atlas account.

```bash
git clone https://github.com/YOUR-USERNAME/spendwise-personal-expense-tracker.git
cd spendwise-personal-expense-tracker

cd server
npm install
cd ../client
npm install
```

## Environment Variables

Create `server/.env` (see `server/.env.example`):

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
MONGODB_URI_TEST=your_test_database_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
```

Create `client/.env` (see `client/.env.example`):

```
VITE_API_URL=http://localhost:5000/api
```

Never commit real `.env` files.

## Running the App

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

Open http://localhost:5173

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Dashboard](docs/screenshots/03-dashboard.png) |
| ![Transactions](docs/screenshots/04-transactions.png) | ![Filters](docs/screenshots/05-filters.png) |
| ![Add](docs/screenshots/06-add-transaction.png) | ![Analytics](docs/screenshots/09-analytics.png) |
| ![Mobile](docs/screenshots/10-mobile-view.png) | ![Tests](docs/screenshots/11-tests.png) |

## Testing

- **Automated:** Jest and Supertest, run with `cd server && npm test`. Tests use a separate test database. Result: **47 passed, 47 total**.
- **Postman:** API requests were tested manually (see the test report).
- **Manual:** see [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Code0 AI Development Experience

See [docs/CODE0_LOG.md](docs/CODE0_LOG.md). Code0 was used as an assistant. Every suggestion was reviewed and verified before being accepted.

## Known Limitations

- The JWT is stored in `localStorage`, which a cross-site scripting attack could read.
- No password reset, email verification or rate limiting.
- CORS allows any origin (should be restricted when deployed).
- "This month" uses the server's time zone.
- Search uses a regular expression, with no text index.
- Analytics covers all time (no period selector).
- After editing a transaction, list filters reset.
- Categories are a fixed list.

## Future Improvements

- Custom categories and budgets
- Month/period selector on analytics
- Export to CSV
- Password reset and refresh tokens
- Deployment (Render and Vercel)