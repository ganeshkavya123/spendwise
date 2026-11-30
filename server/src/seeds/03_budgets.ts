import type { Knex } from 'knex';
import { datedBudgets } from '../database/sampleData';

export async function seed(knex: Knex): Promise<void> {
  const categories = await knex('categories')
    .where({ type: 'expense' })
    .select<{ id: number; name: string }[]>('id', 'name');
  const ids = new Map(categories.map((category) => [category.name, category.id]));

  const rows = datedBudgets().map((item) => {
    if (item.category === null) {
      return { category_id: null, amount: item.amount, month: item.month, year: item.year };
    }
    const categoryId = ids.get(item.category);
    if (!categoryId) throw new Error(`Missing expense category ${item.category}`);
    return { category_id: categoryId, amount: item.amount, month: item.month, year: item.year };
  });

  await knex('budgets').insert(rows);
}
