import type { MoneyType } from '../types';

export interface SeedTransaction {
  offset: number;
  day: number;
  type: MoneyType;
  category: string;
  title: string;
  amount: number;
  description?: string;
}

export interface DatedTransaction extends SeedTransaction {
  transactionDate: string;
}

export interface SeedBudget {
  offset: number;
  category: string | null;
  amount: number;
}

export interface DatedBudget {
  year: number;
  month: number;
  category: string | null;
  amount: number;
}

function row(
  offset: number,
  day: number,
  type: MoneyType,
  category: string,
  title: string,
  amount: number,
  description?: string,
): SeedTransaction {
  return { offset, day, type, category, title, amount, description };
}

const TEMPLATES: SeedTransaction[] = [
  row(0, 1, 'income', 'Salary', 'Monthly salary', 5200, 'Primary paycheck'),
  row(0, 8, 'income', 'Freelance', 'Brand identity project', 850, 'Client work for a studio'),
  row(0, 18, 'income', 'Investments', 'Dividend payout', 140, 'Index fund distribution'),
  row(0, 2, 'expense', 'Food', 'Grocery run', 86.4, 'Weekly shop'),
  row(0, 4, 'expense', 'Food', 'Coffee beans', 18.5),
  row(0, 10, 'expense', 'Food', 'Weekly groceries', 112.3),
  row(0, 16, 'expense', 'Food', 'Dinner out', 46.8),
  row(0, 22, 'expense', 'Food', 'Lunch', 19.25),
  row(0, 23, 'expense', 'Food', 'Farmers market', 54.2),
  row(0, 6, 'expense', 'Shopping', 'Winter jacket', 129, 'Seasonal clothing'),
  row(0, 17, 'expense', 'Shopping', 'Household order', 64.5),
  row(0, 24, 'expense', 'Shopping', 'Notebook set', 22),
  row(0, 25, 'expense', 'Shopping', 'Sneakers', 88),
  row(0, 1, 'expense', 'Transport', 'Metro pass', 64, 'Monthly pass'),
  row(0, 13, 'expense', 'Transport', 'Fuel', 51.75),
  row(0, 27, 'expense', 'Transport', 'Rideshare', 16.4),
  row(0, 28, 'expense', 'Transport', 'Parking', 24),
  row(0, 5, 'expense', 'Bills', 'Electricity', 96.4),
  row(0, 7, 'expense', 'Bills', 'Internet', 69.99),
  row(0, 9, 'expense', 'Bills', 'Phone plan', 45),
  row(0, 12, 'expense', 'Bills', 'Water', 38),
  row(0, 11, 'expense', 'Health', 'Pharmacy', 24.8),
  row(0, 21, 'expense', 'Health', 'Vitamins', 31),
  row(0, 3, 'expense', 'Entertainment', 'Streaming subscription', 15.99),
  row(0, 14, 'expense', 'Entertainment', 'Movie night', 32),
  row(0, 26, 'expense', 'Entertainment', 'Game pass', 22),
  row(0, 19, 'expense', 'Education', 'Online course', 49, 'TypeScript workshop'),
  row(0, 20, 'expense', 'Travel', 'Weekend trip', 210, 'Train and lodging'),
  row(0, 15, 'expense', 'Other', 'Donation', 20),

  row(1, 1, 'income', 'Salary', 'Monthly salary', 5100, 'Primary paycheck'),
  row(1, 14, 'income', 'Freelance', 'Consulting sprint', 640),
  row(1, 3, 'expense', 'Food', 'Groceries', 128.45),
  row(1, 9, 'expense', 'Food', 'Restaurant', 62.3),
  row(1, 18, 'expense', 'Food', 'Market run', 94.1),
  row(1, 26, 'expense', 'Food', 'Takeout', 41.2),
  row(1, 6, 'expense', 'Shopping', 'Shoes', 118),
  row(1, 15, 'expense', 'Shopping', 'Online order', 76.4),
  row(1, 22, 'expense', 'Shopping', 'Home goods', 210),
  row(1, 1, 'expense', 'Transport', 'Transit pass', 64),
  row(1, 11, 'expense', 'Transport', 'Rideshare', 28.75),
  row(1, 19, 'expense', 'Transport', 'Fuel', 47.2),
  row(1, 4, 'expense', 'Bills', 'Electricity', 102.18),
  row(1, 8, 'expense', 'Bills', 'Internet', 69.99),
  row(1, 10, 'expense', 'Bills', 'Phone plan', 45),
  row(1, 13, 'expense', 'Health', 'Dentist', 90),
  row(1, 16, 'expense', 'Entertainment', 'Concert ticket', 85),
  row(1, 3, 'expense', 'Entertainment', 'Streaming subscription', 15.99),
  row(1, 20, 'expense', 'Education', 'Textbook', 39),
  row(1, 7, 'expense', 'Travel', 'Flight deposit', 260),
  row(1, 24, 'expense', 'Travel', 'Weekend hotel', 240),
  row(1, 12, 'expense', 'Other', 'Gift', 18),

  row(2, 1, 'income', 'Salary', 'Monthly salary', 5300),
  row(2, 11, 'income', 'Business', 'Workshop revenue', 480, 'Weekend class'),
  row(2, 2, 'expense', 'Food', 'Groceries', 150),
  row(2, 12, 'expense', 'Food', 'Cafe breakfasts', 88),
  row(2, 21, 'expense', 'Food', 'Dinner with friends', 42),
  row(2, 5, 'expense', 'Shopping', 'Desk organizer', 96),
  row(2, 18, 'expense', 'Shopping', 'Kitchen tools', 64),
  row(2, 1, 'expense', 'Transport', 'Transit pass', 64),
  row(2, 9, 'expense', 'Transport', 'Fuel', 52),
  row(2, 23, 'expense', 'Transport', 'Parking', 30),
  row(2, 4, 'expense', 'Bills', 'Electricity', 188),
  row(2, 6, 'expense', 'Bills', 'Internet', 70),
  row(2, 15, 'expense', 'Health', 'Physiotherapy', 120),
  row(2, 8, 'expense', 'Entertainment', 'Streaming subscription', 15.99),
  row(2, 19, 'expense', 'Entertainment', 'Live music', 68),
  row(2, 14, 'expense', 'Education', 'Language class', 75),
  row(2, 26, 'expense', 'Travel', 'Coast trip', 640, 'Shared cabin'),
  row(2, 17, 'expense', 'Other', 'Charity', 35),

  row(3, 1, 'income', 'Salary', 'Monthly salary', 5000),
  row(3, 16, 'income', 'Freelance', 'Newsletter illustrations', 720),
  row(3, 3, 'expense', 'Food', 'Groceries', 130),
  row(3, 11, 'expense', 'Food', 'Market run', 90),
  row(3, 20, 'expense', 'Food', 'Lunch', 36),
  row(3, 7, 'expense', 'Shopping', 'Headphones', 210),
  row(3, 25, 'expense', 'Shopping', 'Camera lens', 260),
  row(3, 1, 'expense', 'Transport', 'Transit pass', 64),
  row(3, 18, 'expense', 'Transport', 'Fuel', 44),
  row(3, 5, 'expense', 'Bills', 'Electricity', 160),
  row(3, 6, 'expense', 'Bills', 'Phone plan', 55),
  row(3, 13, 'expense', 'Health', 'Pharmacy', 40),
  row(3, 2, 'expense', 'Entertainment', 'Streaming subscription', 15.99),
  row(3, 22, 'expense', 'Entertainment', 'Cinema', 28),
  row(3, 9, 'expense', 'Education', 'Notebooks', 25),
  row(3, 27, 'expense', 'Travel', 'Train tickets', 180),
  row(3, 15, 'expense', 'Other', 'Household misc', 22),

  row(4, 1, 'income', 'Salary', 'Monthly salary', 4900),
  row(4, 9, 'income', 'Investments', 'Dividend payout', 175),
  row(4, 21, 'income', 'Other', 'Sold unused bike', 240),
  row(4, 2, 'expense', 'Food', 'Groceries', 110),
  row(4, 10, 'expense', 'Food', 'Weekly shop', 98),
  row(4, 19, 'expense', 'Food', 'Takeout', 40),
  row(4, 8, 'expense', 'Shopping', 'Running shoes', 132),
  row(4, 16, 'expense', 'Shopping', 'Home candle', 28),
  row(4, 1, 'expense', 'Transport', 'Transit pass', 64),
  row(4, 14, 'expense', 'Transport', 'Fuel', 58),
  row(4, 4, 'expense', 'Bills', 'Electricity', 174),
  row(4, 7, 'expense', 'Bills', 'Internet', 66),
  row(4, 12, 'expense', 'Health', 'Clinic visit', 85),
  row(4, 3, 'expense', 'Entertainment', 'Streaming subscription', 15.99),
  row(4, 18, 'expense', 'Entertainment', 'Board game night', 44),
  row(4, 11, 'expense', 'Education', 'Online course', 55),
  row(4, 24, 'expense', 'Travel', 'City break', 420),
  row(4, 20, 'expense', 'Other', 'Donation', 30),

  row(5, 1, 'income', 'Salary', 'Monthly salary', 4800),
  row(5, 18, 'income', 'Freelance', 'Portfolio site', 560),
  row(5, 3, 'expense', 'Food', 'Groceries', 102),
  row(5, 12, 'expense', 'Food', 'Market run', 88),
  row(5, 22, 'expense', 'Food', 'Coffee', 33),
  row(5, 6, 'expense', 'Shopping', 'Jacket', 140),
  row(5, 15, 'expense', 'Shopping', 'Stationery', 48),
  row(5, 1, 'expense', 'Transport', 'Transit pass', 64),
  row(5, 17, 'expense', 'Transport', 'Rideshare', 39),
  row(5, 5, 'expense', 'Bills', 'Electricity', 166),
  row(5, 8, 'expense', 'Bills', 'Phone plan', 62),
  row(5, 13, 'expense', 'Health', 'Pharmacy', 70),
  row(5, 9, 'expense', 'Entertainment', 'Concert ticket', 90),
  row(5, 4, 'expense', 'Education', 'Books', 40),
  row(5, 26, 'expense', 'Travel', 'Day trip', 310),
  row(5, 19, 'expense', 'Other', 'Charity', 18),
];

export const BUDGETS: SeedBudget[] = [
  { offset: 0, category: null, amount: 2000 },
  { offset: 0, category: 'Food', amount: 450 },
  { offset: 0, category: 'Shopping', amount: 340 },
  { offset: 0, category: 'Transport', amount: 200 },
  { offset: 0, category: 'Bills', amount: 300 },
  { offset: 0, category: 'Health', amount: 120 },
  { offset: 0, category: 'Entertainment', amount: 50 },
  { offset: 0, category: 'Education', amount: 80 },
  { offset: 0, category: 'Travel', amount: 300 },
  { offset: 0, category: 'Other', amount: 50 },
  { offset: 1, category: null, amount: 1750 },
  { offset: 1, category: 'Food', amount: 300 },
  { offset: 1, category: 'Shopping', amount: 450 },
  { offset: 1, category: 'Transport', amount: 180 },
  { offset: 1, category: 'Bills', amount: 250 },
  { offset: 1, category: 'Health', amount: 150 },
  { offset: 1, category: 'Entertainment', amount: 120 },
  { offset: 1, category: 'Education', amount: 80 },
  { offset: 1, category: 'Travel', amount: 550 },
  { offset: 1, category: 'Other', amount: 40 },
];

function shift(offset: number, today: Date): { year: number; month: number } {
  const date = new Date(today.getFullYear(), today.getMonth() - offset, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function datedTransactions(today = new Date()): DatedTransaction[] {
  return TEMPLATES.flatMap((item) => {
    const { year, month } = shift(item.offset, today);
    const lastDay = new Date(year, month, 0).getDate();
    const day = Math.min(item.day, lastDay);
    const date = new Date(year, month - 1, day);
    const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);
    if (date > endOfToday) return [];
    const transactionDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return [{ ...item, transactionDate }];
  });
}

export function datedBudgets(today = new Date()): DatedBudget[] {
  return BUDGETS.map((item) => {
    const period = shift(item.offset, today);
    return { year: period.year, month: period.month, category: item.category, amount: item.amount };
  });
}
