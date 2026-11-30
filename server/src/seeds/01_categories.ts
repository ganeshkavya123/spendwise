import type { Knex } from 'knex';

const expenseCategories = [
  { name: 'Food', icon: 'utensils', color: '#D97706' },
  { name: 'Shopping', icon: 'shopping-bag', color: '#7C3AED' },
  { name: 'Transport', icon: 'car', color: '#2563EB' },
  { name: 'Bills', icon: 'receipt', color: '#E11D48' },
  { name: 'Health', icon: 'heart-pulse', color: '#DB2777' },
  { name: 'Entertainment', icon: 'clapperboard', color: '#EA580C' },
  { name: 'Education', icon: 'graduation-cap', color: '#4F46E5' },
  { name: 'Travel', icon: 'plane', color: '#0D9488' },
  { name: 'Other', icon: 'ellipsis', color: '#64748B' },
];

const incomeCategories = [
  { name: 'Salary', icon: 'briefcase', color: '#047857' },
  { name: 'Freelance', icon: 'laptop', color: '#0284C7' },
  { name: 'Business', icon: 'building-2', color: '#7C3AED' },
  { name: 'Investments', icon: 'trending-up', color: '#15803D' },
  { name: 'Other', icon: 'wallet', color: '#475569' },
];

export async function seed(knex: Knex): Promise<void> {
  await knex.raw('TRUNCATE TABLE budgets, transactions, categories RESTART IDENTITY CASCADE');

  await knex('categories').insert([
    ...expenseCategories.map((category) => ({ ...category, type: 'expense', is_default: true })),
    ...incomeCategories.map((category) => ({ ...category, type: 'income', is_default: true })),
  ]);
}
