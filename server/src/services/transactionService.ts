import type { Knex } from 'knex';
import { db } from '../database/connection';
import type { MoneyType, Transaction, TransactionFilters, TransactionInput } from '../types';
import { ApiError } from '../utils/ApiError';
import { monthBounds, toDateString, toIsoDateTime } from '../utils/dates';
import { escapeLike } from '../utils/like';
import { roundMoney } from '../utils/money';

interface TransactionRow {
  id: number;
  title: string;
  description: string | null;
  amount: number | string;
  type: MoneyType;
  category_id: number;
  transaction_date: Date | string;
  created_at: Date | string;
  updated_at: Date | string;
  category_name: string;
  category_icon: string;
  category_color: string;
}

function baseQuery(connection: Knex = db) {
  return connection('transactions as t')
    .innerJoin('categories as c', 'c.id', 't.category_id')
    .select(
      't.id',
      't.title',
      't.description',
      't.amount',
      't.type',
      't.category_id',
      't.transaction_date',
      't.created_at',
      't.updated_at',
      'c.name as category_name',
      'c.icon as category_icon',
      'c.color as category_color',
    );
}

function mapTransaction(row: TransactionRow): Transaction {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    amount: roundMoney(Number(row.amount)),
    type: row.type,
    categoryId: row.category_id,
    categoryName: row.category_name,
    categoryIcon: row.category_icon,
    categoryColor: row.category_color,
    transactionDate: toDateString(row.transaction_date),
    createdAt: toIsoDateTime(row.created_at),
    updatedAt: toIsoDateTime(row.updated_at),
  };
}

function normalizeDescription(description?: string | null): string | null {
  const trimmed = description?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

async function requireCategory(connection: Knex, categoryId: number, type: MoneyType) {
  const category = await connection('categories').where({ id: categoryId }).first();
  if (!category) throw new ApiError(400, 'Category not found');
  if (category.type !== type) throw new ApiError(400, 'Category does not match the transaction type');
  return category;
}

export async function list(filters: TransactionFilters): Promise<Transaction[]> {
  const query = baseQuery();

  if (filters.search) {
    const term = `%${escapeLike(filters.search)}%`;
    query.where((builder) => {
      builder
        .whereRaw("t.title ILIKE ? ESCAPE '\\'", [term])
        .orWhereRaw("coalesce(t.description, '') ILIKE ? ESCAPE '\\'", [term]);
    });
  }
  if (filters.categoryId) query.where('t.category_id', filters.categoryId);
  if (filters.type) query.where('t.type', filters.type);
  if (filters.month && filters.year) {
    const range = monthBounds(filters.year, filters.month);
    query.where('t.transaction_date', '>=', range.start).where('t.transaction_date', '<', range.end);
  }
  if (filters.from) query.where('t.transaction_date', '>=', filters.from);
  if (filters.to) query.where('t.transaction_date', '<=', filters.to);

  const direction = filters.sort === 'date_asc' ? 'asc' : 'desc';
  query.orderBy('t.transaction_date', direction).orderBy('t.id', direction);
  if (filters.limit) query.limit(filters.limit);

  const rows = (await query) as TransactionRow[];
  return rows.map(mapTransaction);
}

export async function getById(id: number): Promise<Transaction> {
  const row = (await baseQuery().where('t.id', id).first()) as TransactionRow | undefined;
  if (!row) throw new ApiError(404, 'Transaction not found');
  return mapTransaction(row);
}

export async function create(input: TransactionInput): Promise<Transaction> {
  return db.transaction(async (trx) => {
    await requireCategory(trx, input.categoryId, input.type);
    const [created] = await trx('transactions')
      .insert({
        title: input.title,
        description: normalizeDescription(input.description),
        amount: roundMoney(input.amount),
        type: input.type,
        category_id: input.categoryId,
        transaction_date: input.transactionDate,
      })
      .returning('id');
    const id = typeof created === 'object' ? created.id : created;
    const row = (await baseQuery(trx).where('t.id', id).first()) as TransactionRow | undefined;
    if (!row) throw new ApiError(500, 'Transaction could not be loaded');
    return mapTransaction(row);
  });
}

export async function update(id: number, input: TransactionInput): Promise<Transaction> {
  return db.transaction(async (trx) => {
    const existing = await trx('transactions').where({ id }).first();
    if (!existing) throw new ApiError(404, 'Transaction not found');
    await requireCategory(trx, input.categoryId, input.type);
    await trx('transactions').where({ id }).update({
      title: input.title,
      description: normalizeDescription(input.description),
      amount: roundMoney(input.amount),
      type: input.type,
      category_id: input.categoryId,
      transaction_date: input.transactionDate,
      updated_at: trx.fn.now(),
    });
    const row = (await baseQuery(trx).where('t.id', id).first()) as TransactionRow | undefined;
    if (!row) throw new ApiError(404, 'Transaction not found');
    return mapTransaction(row);
  });
}

export async function remove(id: number): Promise<void> {
  const deleted = await db('transactions').where({ id }).del();
  if (!deleted) throw new ApiError(404, 'Transaction not found');
}
