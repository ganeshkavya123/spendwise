import { db } from '../database/connection';
import { Category, CategoryInput, CategoryRow, MoneyType } from '../types';
import { ApiError } from '../utils/ApiError';
import { isUniqueViolation } from '../utils/ids';
import { toIsoDateTime } from '../utils/dates';

function mapCategory(row: CategoryRow): Category {
  return {
    id: Number(row.id),
    name: row.name,
    type: row.type,
    icon: row.icon,
    color: row.color,
    isDefault: Boolean(row.is_default),
    transactionCount: Number(row.transaction_count ?? 0),
    budgetCount: Number(row.budget_count ?? 0),
    createdAt: toIsoDateTime(row.created_at),
    updatedAt: toIsoDateTime(row.updated_at),
  };
}

function categoryQuery() {
  return db('categories as c')
    .leftJoin('transactions as t', 't.category_id', 'c.id')
    .leftJoin('budgets as b', 'b.category_id', 'c.id')
    .groupBy('c.id')
    .select('c.id', 'c.name', 'c.type', 'c.icon', 'c.color', 'c.is_default', 'c.created_at', 'c.updated_at')
    .countDistinct({ transaction_count: 't.id' })
    .countDistinct({ budget_count: 'b.id' });
}

export async function listCategories(type?: MoneyType): Promise<Category[]> {
  const query = categoryQuery().orderBy('c.is_default', 'desc').orderBy('c.id', 'asc');
  if (type) query.where('c.type', type);
  const rows = (await query) as CategoryRow[];
  return rows.map(mapCategory);
}

export async function getCategory(id: number): Promise<Category> {
  const row = (await categoryQuery().where('c.id', id).first()) as CategoryRow | undefined;
  if (!row) throw new ApiError(404, 'Category not found.');
  return mapCategory(row);
}

async function findNameClash(name: string, type: MoneyType, ignoreId?: number) {
  const query = db('categories').whereRaw('lower(name) = ?', [name.toLowerCase()]).where({ type });
  if (ignoreId) query.whereNot({ id: ignoreId });
  return (await query.first()) as { id: number; name: string } | undefined;
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const existing = await findNameClash(input.name, input.type);
  if (existing) {
    throw new ApiError(409, `A ${input.type} category named "${existing.name}" already exists.`);
  }

  try {
    const inserted = (await db('categories')
      .insert({
        name: input.name,
        type: input.type,
        icon: input.icon,
        color: input.color.toUpperCase(),
        is_default: false,
      })
      .returning('id')) as Array<{ id: number }>;

    return getCategory(Number(inserted[0].id));
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new ApiError(409, `A ${input.type} category named "${input.name}" already exists.`);
    }
    throw error;
  }
}

export async function updateCategory(id: number, input: CategoryInput): Promise<Category> {
  return db.transaction(async (trx) => {
    const current = await trx('categories').where({ id }).first().forUpdate();
    if (!current) throw new ApiError(404, 'Category not found.');
    if (current.is_default) throw new ApiError(403, 'Default categories cannot be edited.');

    if (current.type !== input.type) {
      const usage = (await trx('transactions').where({ category_id: id }).count('* as count').first()) as
        | { count: string | number }
        | undefined;
      if (Number(usage?.count ?? 0) > 0) {
        throw new ApiError(409, 'This category is used by transactions, so its type cannot change.');
      }
    }

    const existing = await trx('categories')
      .whereRaw('lower(name) = ?', [input.name.toLowerCase()])
      .where({ type: input.type })
      .whereNot({ id })
      .first();
    if (existing) {
      throw new ApiError(409, `A ${input.type} category named "${existing.name}" already exists.`);
    }

    await trx('categories').where({ id }).update({
      name: input.name,
      type: input.type,
      icon: input.icon,
      color: input.color.toUpperCase(),
      updated_at: trx.fn.now(),
    });

    const row = (await trx('categories as c')
      .leftJoin('transactions as t', 't.category_id', 'c.id')
      .leftJoin('budgets as b', 'b.category_id', 'c.id')
      .where('c.id', id)
      .groupBy('c.id')
      .select('c.id', 'c.name', 'c.type', 'c.icon', 'c.color', 'c.is_default', 'c.created_at', 'c.updated_at')
      .countDistinct({ transaction_count: 't.id' })
      .countDistinct({ budget_count: 'b.id' })
      .first()) as CategoryRow;

    return mapCategory(row);
  });
}

export async function deleteCategory(id: number): Promise<void> {
  await db.transaction(async (trx) => {
    const category = await trx('categories').where({ id }).first().forUpdate();
    if (!category) throw new ApiError(404, 'Category not found.');
    if (category.is_default) throw new ApiError(403, 'Default categories cannot be deleted.');

    const transactions = (await trx('transactions').where({ category_id: id }).count('* as count').first()) as
      | { count: string | number }
      | undefined;
    if (Number(transactions?.count ?? 0) > 0) {
      throw new ApiError(409, 'This category is used by transactions and cannot be deleted.');
    }

    const budgets = (await trx('budgets').where({ category_id: id }).count('* as count').first()) as
      | { count: string | number }
      | undefined;
    if (Number(budgets?.count ?? 0) > 0) {
      throw new ApiError(409, 'This category is used by a budget and cannot be deleted.');
    }

    await trx('categories').where({ id }).del();
  });
}
