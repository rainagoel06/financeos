# FinanceOS

A full-stack personal finance management app: Next.js 14 (App Router) + TypeScript + Tailwind CSS + Prisma + SQLite. No Clerk, Supabase, or Firebase — auth, database, and email are all self-contained.

## Features

- Email/password signup & login (bcrypt-hashed passwords, JWT session in an httpOnly cookie)
- Email verification and forgot/reset password flows (real one-time tokens with expiry)
- Dashboard: balance, income, expenses, net savings, 6-month cash flow chart, recent activity, budget & goal summaries, insight previews
- Transactions: full CRUD, categories, type/category/search filters, pagination
- Budgets: monthly spending limits per category, live progress bars, automatic alert notifications
- Savings goals: target amount/date, contribute or withdraw, automatic "goal reached" notification
- Analytics: income vs. expense bar chart, category breakdown donut chart, trend stats
- AI-style financial insights: a rule-based engine that reads your real transactions/budgets/goals and writes plain-language observations (spending trend, savings rate, top category, budget alerts, goal deadlines) — no external API key required
- Notifications center with read/unread state
- Profile & settings: name, currency, monthly income goal, password change, category management, account deletion

## Getting started

**Requirements:** Node.js 18.18+ (20 LTS recommended) and npm.

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Visit http://localhost:3000. You'll be redirected to `/signup` to create your first account.

### Optional: load demo data

```bash
npm run db:seed
```

This creates a demo account (`demo@financeos.app` / `password123`) preloaded with a few months of transactions, budgets, and goals so you can see every screen populated immediately.

### Environment variables

Copy `.env.example` to `.env` if it isn't already present (already done in this project). Key variables:

- `DATABASE_URL` — SQLite file path, defaults to `file:./dev.db`
- `JWT_SECRET` — replace with a long random string before deploying anywhere real
- `APP_URL` — used to build verification/reset links, defaults to `http://localhost:3000`
- `SMTP_*` — optional. If left blank, FinanceOS doesn't fail — it logs the verification/reset email to the server console instead, and the API responses include the link directly in development so the flow is fully testable without an email provider. Fill these in (e.g. with Mailtrap, Resend's SMTP, or your own SMTP provider) to send real emails.

### Production build

```bash
npm run build
npm start
```

## Project structure

```
prisma/schema.prisma       Database schema (User, Category, Transaction, Budget, Goal, Notification, VerificationToken)
prisma/seed.ts             Demo data seed script
src/lib/                   Auth, mailer, validation (zod), utils, and the insights engine
src/middleware.ts          Route protection (redirects unauthenticated users away from the app, authenticated users away from auth pages)
src/app/(auth)/            Login, signup, forgot/reset password, verify email
src/app/(app)/             Dashboard, transactions, budgets, goals, analytics, insights, notifications, settings
src/app/api/                All backend routes consumed by the pages above
src/components/            Shared UI: modals, sidebar shell, form primitives
```

## Notes

- All amounts are stored as floats in the user's chosen currency; no multi-currency conversion is performed.
- The "AI insights" are computed entirely from your own data with deterministic rules (no external LLM calls, so there's nothing extra to configure or pay for). If you'd rather wire this up to a real LLM later, `src/lib/insights.ts` is the only file you need to change — swap `generateInsights` for a call to your model of choice, passing it the same transaction/budget/goal data.
