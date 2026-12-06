# FinanceOS

A full-stack personal finance management web application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma**, and **SQLite**. Authentication, database persistence, email workflows, financial analytics, and receipt parsing are all self-contained within a single repository.

## Features

- **Authentication & Account Security**: Email/password signup and login (`bcryptjs` password hashing + `jose` HS256 JWT stored in an `httpOnly` cookie), email verification, and forgot/reset password flows using expiring one-time database tokens (`VerificationToken`).
- **Public Marketing Pages**: Landing page (`/`), features overview (`/features`), and about page (`/about`) with an interactive dashboard preview.
- **Dashboard (`/dashboard`)**: Live balance, income, expenses, net savings, 6-month cash flow area chart, recent transactions, budget and goal summaries, rule-based financial insights, and an investment categories feed.
- **Transactions & AI Receipt Scanning (`/transactions`)**:
  - Full CRUD for income and expense transactions with category assignment, type/category/search filters, and pagination.
  - Upload receipt/invoice images (`ReceiptUploadModal`) parsed server-side via **Groq Vision** (`GROQ_API_KEY`) with a local client/server OCR parser fallback (`ocr-engine.ts` + `receipt-parser.ts`).
- **Financial Planning (`/financial-planning`, `/budgets`, `/goals`)**:
  - **Monthly Budgets**: Per-category spending limits, live utilization progress bars, and automatic threshold alert notifications.
  - **Savings Goals**: Target amounts and dates, contribute/withdraw flows, and automatic "Goal reached" notifications.
- **Analytics (`/analytics`)**: Income vs. expense comparisons, category breakdowns, and multi-month spending/savings trends powered by Recharts.
- **Rule-Based Insights**: Deterministic engine (`src/lib/insights.ts`) analyzing transactions, budgets, and goals for spending trends, savings rate, top categories, budget alerts, and goal deadlines—no external LLM key required.
- **Recurring Income**: Configurable recurring monthly salary/income automation (`src/lib/recurring-income.ts`) triggered on authenticated sessions.
- **Notifications**: In-app notification bell popover in the shell with unread badge count, mark-as-read, and delete actions.
- **Profile & Settings (`/settings`)**: Profile details, display currency, monthly income goal, recurring income settings, password change, custom category management, and account deletion.

## Tech Stack

- **Framework**: Next.js 14 (App Router), React 18, TypeScript
- **Styling & UI**: Tailwind CSS, `lucide-react`, Recharts
- **Database & ORM**: Prisma 5 + SQLite (`prisma/schema.prisma`)
- **Auth & Validation**: `jose` (JWT), `bcryptjs`, `zod`
- **Email & AI (Optional)**: `nodemailer` (SMTP), Groq Vision API (`GROQ_API_KEY`)

## Getting Started

**Prerequisites:** Node.js `18.18+` (Node 20 LTS recommended) and `npm`.

1. **Install dependencies and initialize the database:**

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
```

2. **Start the development server:**

```bash
npm run dev
```

Visit `http://localhost:3000`. Unauthenticated visits to protected routes redirect to `/login` (and `/signup` lets you create an account).

### Optional: Seed Demo Data

```bash
npm run db:seed
```

This creates a verified demo account (`demo@financeos.app` / `password123`) populated with multi-month transactions, budgets, savings goals, and sample notifications.

### Environment Variables

See `.env.example` for all supported variables:

| Variable | Description | Default |
| --- | --- | --- |
| `DATABASE_URL` | SQLite connection string | `"file:./dev.db"` |
| `JWT_SECRET` | Secret key used to sign session JWTs (replace in production) | — |
| `APP_URL` | Base URL used for email verification and password reset links | `"http://localhost:3000"` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Optional SMTP settings for real emails; when blank, emails log to the server console | `""` |
| `GROQ_API_KEY` | Optional Groq API key for AI Vision receipt scanning (`src/lib/groq-vision.ts`); falls back to local parsing if unset | `""` |

### Available Scripts

- `npm run dev` — Run the Next.js development server
- `npm run build` — Build the production bundle
- `npm start` — Start the production server
- `npm run lint` — Run Next.js ESLint
- `npm run db:push` — Push Prisma schema changes to SQLite
- `npm run db:seed` — Seed demo data via `tsx prisma/seed.ts`

## Project Structure

```text
prisma/
  schema.prisma            Database models (User, VerificationToken, Category, Transaction, Budget, Goal, Notification)
  seed.ts                  Demo data seed script
src/
  middleware.ts            JWT session guard for protected app routes and auth pages
  app/
    page.tsx               Public landing page
    features/, about/      Public marketing pages
    (auth)/                Login, signup, forgot/reset password, email verification
    (app)/                 Authenticated pages: dashboard, transactions, financial-planning, analytics, settings
    api/                   REST API route handlers (auth, transactions, scan-receipt, budgets, goals, categories, analytics, insights, investments, notifications, profile)
  components/              AppShell, modals (Transaction, ReceiptUpload, Budget, Goal, Contribute, Confirm), StatCard, UI primitives
  lib/                     Auth, Prisma client, Zod validators, mailer, insights engine, recurring income, Groq Vision & receipt parsers
```
