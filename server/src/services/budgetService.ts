import type { Knex } from 'knex';
import { db } from '../database/connection';
import type { Budget, BudgetInput, BudgetList } from '../types';
import { ApiError } from '../utils/ApiError';
import { rethrowDatabaseError } from '../utils/dbErrors';
import { monthBounds, toIsoDateTime } from '../utils/dates';
import { budgetStatus, roundMoney } from '../utils/money';

interface BudgetRow {
  id: number;
  category_id: number | null;
  amount: number | string;
  month: number;
  year: number;
  created_at: Date | string;
  updated_at: Date | string;
  category_name: string | null;
  category_icon: string | null;
  category_color: string | null;
}

interface SpentRow {
  category_id: number;
  spent: number | string;
}

async function spentForMonth(connection: Knex, month: number, year: number) {
  const range = monthBounds(year, month);
  const [rows, totalRow] = await Promise.all([
    connection('transactions')
      .where('type', 'expense')
      .where('transaction_date', '>=', range.start)
      .where('transaction_date', '<', range.end)
      .groupBy('category_id')
      .select('category_id')
      .sum({ spent: 'amount' }) as Promise<SpentRow[]>,
    connection('transactions')
      .where('type', 'expense')
      .where('transaction_date', '>=', range.start)
      .where('transaction_date', '<', range.end)
      .sum({ total: 'amount' })
      .first<{ total: number | string | null }>(),
  ]);

  const spentByCategory = new Map<number, number>();
  for (const row of rows) {
    spentByCategory.set(Number(row.category_id), roundMoney(Number(row.spent)));
  }

  return {
    totalSpent: roundMoney(Number(totalRow?.total ?? 0)),
    spentByCategory,
  };
}

function mapBudget(row: BudgetRow, spent: number): Budget {
  const amount = roundMoney(Number(row.amount));
  const percentUsed = amount === 0 ? 0 : roundMoney((spent / amount) * 100);
  return {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categoryIcon: row.category_icon,
    categoryColor: row.category_color,
    amount,
    spent,
    remaining: roundMoney(amount - spent),
    percentUsed,
    status: budgetStatus(percentUsed),
    month: row.month,
    year: row.year,
    createdAt: toIsoDateTime(row.created_at),
    updatedAt: toIsoDateTime(row.updated_at),
  };
}

function budgetQuery(connection: Knex = db) {
  return connection('budgets as b')
    .leftJoin('categories as c', 'c.id', 'b.category_id')
    .select(
      'b.id',
      'b.category_id',
      'b.amount',
      'b.month',
      'b.year',
      'b.created_at',
      'b.updated_at',
      'c.name as category_name',
      'c.icon as category_icon',
      'c.color as category_color',
    );
}

async function assertBudgetCategory(connection: Knex, categoryId: number | null) {
  if (categoryId === null) return;
  const category = await connection('categories').where({ id: categoryId }).first();
  if (!category) throw new ApiError(400, 'Category not found');
  if (category.type !== 'expense') throw new ApiError(400, 'Budgets can only be set for expense categories');
}

export async function list(month: number, year: number): Promise<BudgetList> {
  const [rows, spending] = await Promise.all([
    budgetQuery()
      .where('b.month', month)
      .where('b.year', year)
      .orderByRaw('b.category_id nulls first')
      .orderBy('c.name', 'asc') as Promise<BudgetRow[]>,
    spentForMonth(db, month, year),
  ]);

  return {
    month,
    year,
    totalSpent: spending.totalSpent,
    budgets: rows.map((row) => {
      const spent = row.category_id == null ? spending.totalSpent : (spending.spentByCategory.get(row.category_id) ?? 0);
      return mapBudget(row, spent);
    }),
  };
}

export async function create(input: BudgetInput): Promise<Budget> {
  try {
    return await db.transaction(async (trx) => {
      await assertBudgetCategory(trx, input.categoryId);
      const existingQuery = trx('budgets').where({ month: input.month, year: input.year });
      if (input.categoryId === null) existingQuery.whereNull('category_id');
      else existingQuery.where({ category_id: input.categoryId });
      const existing = await existingQuery.first();
      if (existing) throw new ApiError(409, 'A budget already exists for this month');

      const [created] = await trx('budgets')
        .insert({
          category_id: input.categoryId,
          amount: roundMoney(input.amount),
          month: input.month,
          year: input.year,
        })
        .returning('id');
      const id = typeof created === 'object' ? created.id : created;
      const row = (await budgetQuery(trx).where('b.id', id).first()) as BudgetRow | undefined;
      if (!row) throw new ApiError(500, 'Budget could not be loaded');
      const spending = await spentForMonth(trx, input.month, input.year);
      const spent = row.category_id == null ? spending.totalSpent : (spending.spentByCategory.get(row.category_id) ?? 0);
      return mapBudget(row, spent);
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    rethrowDatabaseError(error);
  }
}

export async function update(id: number, input: BudgetInput): Promise<Budget> {
  try {
    return await db.transaction(async (trx) => {
      const current = await trx('budgets').where({ id }).first();
      if (!current) throw new ApiError(404, 'Budget not found');
      await assertBudgetCategory(trx, input.categoryId);

      const conflictQuery = trx('budgets').where({ month: input.month, year: input.year }).whereNot({ id });
      if (input.categoryId === null) conflictQuery.whereNull('category_id');
      else conflictQuery.where({ category_id: input.categoryId });
      const conflict = await conflictQuery.first();
      if (conflict) throw new ApiError(409, 'A budget already exists for this month');

      await trx('budgets').where({ id }).update({
        category_id: input.categoryId,
        amount: roundMoney(input.amount),
        month: input.month,
        year: input.year,
        updated_at: trx.fn.now(),
      });

      const row = (await budgetQuery(trx).where('b.id', id).first()) as BudgetRow | undefined;
      if (!row) throw new ApiError(404, 'Budget not found');
      const spending = await spentForMonth(trx, input.month, input.year);
      const spent = row.category_id == null ? spending.totalSpent : (spending.spentByCategory.get(row.category_id) ?? 0);
      return mapBudget(row, spent);
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    rethrowDatabaseError(error);
  }
}

export async function remove(id: number): Promise<void> {
  const deleted = await db('budgets').where({ id }).del();
  if (!deleted) throw new ApiError(404, 'Budget not found');
}

export const listBudgets = list;
export const createBudget = create;
export const updateBudget = update;
export const deleteBudget = remove;
