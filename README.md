# SpendWise

SpendWise is a personal expense and budget tracker. It is a small, single-user finance dashboard: record income and expenses, organize them with categories, and compare spending with monthly budgets. The numbers on the dashboard are calculated from the transactions stored in PostgreSQL.

Sample data is fictional and is only there so the dashboard is populated the first time you open it.

## Features

- Monthly dashboard with income, expenses, balance, and remaining budget
- Income versus expenses chart, category donut chart, and a six-month spending trend
- Recent transactions, top spending categories, and budget progress
- Create, edit, delete, search, filter, and sort transactions
- Default income and expense categories, plus custom categories with an icon and color
- Monthly overall budget and per-category budgets, with spent, remaining, and percent used
- Warnings when spending reaches 80% of a budget and when it goes over the limit
- Loading, empty, and error states, plus success and error notifications
- Responsive layout with a sidebar on desktop and a drawer on smaller screens

## Tech stack

- React, TypeScript, Vite, React Router, CSS
- Recharts and Lucide React
- Node.js, Express, TypeScript
- PostgreSQL with Knex.js for queries, migrations, and seeds

Knex is the only database layer. The project does not use Prisma, Sequelize, or TypeORM.

## Project structure

```text
spendwise/
├── client/                 React application
│   └── src/
│       ├── components/     Sidebar, Header, cards, table, forms, modal, states
│       ├── pages/          Dashboard, Transactions, Budgets, Categories
│       ├── layouts/
│       ├── services/       API client
│       ├── hooks/
│       ├── types/
│       └── utils/
├── server/                 Express API
│   ├── knexfile.cjs
│   ├── .env.example
│   └── src/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── database/
│       ├── migrations/
│       ├── seeds/
│       ├── middleware/
│       ├── types/
│       └── utils/
└── README.md
```

## Prerequisites

- Node.js 20 or newer and npm
- PostgreSQL 14 or newer
- pgAdmin 4, or another PostgreSQL client, for creating the database

## Create the database in pgAdmin 4

1. Install PostgreSQL and pgAdmin 4, then open pgAdmin.
2. In the browser tree, connect to your local PostgreSQL server. Use the password you chose when PostgreSQL was installed.
3. Right-click **Databases** and choose **Create → Database**.
4. Set the database name to `spendwise`.
5. Leave the owner as your login role (often `postgres`) and click **Save**.
6. You do not need to create tables yourself. Knex migrations create them.

If you prefer Docker instead of a local install:

```bash
docker run -d --name spendwise-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=spendwise -p 5432:5432 postgres:16
```

pgAdmin can connect to that container with host `localhost`, port `5432`, database `spendwise`, user `postgres`, and password `postgres`.

## Environment configuration

Copy the example file and set the credentials for the role you use in pgAdmin. Do not commit `server/.env`.

```bash
cp server/.env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

`server/.env.example`:

```text
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=spendwise
DB_USER=postgres
DB_PASSWORD=your_password
```

`DB_PASSWORD` must be the password for `DB_USER`. The API reads these variables at startup and does not contain a hardcoded password.

## Installation

From the project root:

```bash
npm install
npm run install:all
```

`install:all` installs the server and client dependencies.

## Migrations

Apply the schema:

```bash
npm run migrate
```

Roll the last migration back:

```bash
npm run migrate:rollback
```

These commands run Knex against `server/src/migrations`.

## Seed data

Load default categories, fictional transactions for the last six months, and sample budgets:

```bash
npm run seed
```

Seeding clears categories, transactions, and budgets, then inserts the sample set again. Run migrations before the first seed.

To migrate and seed in one step:

```bash
npm run db:setup
```

## Run the app

Start the API and the Vite dev server together:

```bash
npm run dev
```

Or run them in two terminals:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

- App: http://localhost:5173
- API: http://localhost:4000

The Vite dev server proxies `/api` to the API, so the browser talks to the same origin during development.

Production builds:

```bash
npm run build
npm start --prefix server
npm run preview --prefix client
```

The preview server also proxies `/api` to http://localhost:4000.

## API

Responses use `{ "success": true, "data": ... }` or `{ "success": false, "error": { "message": "..." } }`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and database check |
| GET | `/api/transactions` | List transactions. Query: `search`, `categoryId`, `type`, `month`, `year`, `from`, `to`, `sort`, `limit` |
| GET | `/api/transactions/:id` | One transaction |
| POST | `/api/transactions` | Create a transaction |
| PUT | `/api/transactions/:id` | Replace a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |
| GET | `/api/categories` | List categories. Optional `type` of `income` or `expense` |
| POST | `/api/categories` | Create a custom category |
| PUT | `/api/categories/:id` | Edit a custom category |
| DELETE | `/api/categories/:id` | Delete a custom category that is not in use |
| GET | `/api/budgets?month=&year=` | Budgets for a month, with spent and remaining amounts |
| POST | `/api/budgets` | Create a budget. `categoryId: null` is the overall monthly limit |
| PUT | `/api/budgets/:id` | Update a budget |
| DELETE | `/api/budgets/:id` | Delete a budget |
| GET | `/api/dashboard/summary?month=&year=` | Income, expenses, balance, and overall budget |
| GET | `/api/dashboard/income-expense?month=&year=` | Income and expenses for the six months ending in the selected month |
| GET | `/api/dashboard/category-breakdown?month=&year=` | Expense totals by category |
| GET | `/api/dashboard/spending-trend?month=&year=` | Expense totals for those six months |

Amounts are positive numbers. A transaction’s category must be the same type as the transaction. Default categories cannot be edited or deleted. A custom category cannot be deleted while a transaction or budget still uses it.

## Screenshots

Add captures to `docs/screenshots/` and replace these placeholders.

| Screen | Preview |
| --- | --- |
| Dashboard | `docs/screenshots/dashboard.png` |
| Transactions | `docs/screenshots/transactions.png` |
| Budgets | `docs/screenshots/budgets.png` |
| Categories | `docs/screenshots/categories.png` |

## Troubleshooting

- **Missing environment variable.** Copy `server/.env.example` to `server/.env` and fill in every value.
- **Password authentication failed.** `DB_PASSWORD` does not match the PostgreSQL role. Reset it in pgAdmin under Login/Group Roles, or update `.env`.
- **Database `spendwise` does not exist.** Create it in pgAdmin, then run `npm run db:setup`.
- **Connection refused.** PostgreSQL is not running, or `DB_HOST` / `DB_PORT` does not match the server shown in pgAdmin.
- **The dashboard is empty.** Run `npm run seed`. Sample rows are dated relative to the day you seed, across the current month and the five months before it.
