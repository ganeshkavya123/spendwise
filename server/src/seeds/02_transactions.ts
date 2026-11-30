import type { Knex } from 'knex';
import { datedTransactions } from '../database/sampleData';

export async function seed(knex: Knex): Promise<void> {
  const categories = await knex('categories').select<{ id: number; name: string; type: string }[]>('id', 'name', 'type');
  const ids = new Map(categories.map((category) => [`${category.type}:${category.name}`, category.id]));

  const rows = datedTransactions().map((item) => {
    const categoryId = ids.get(`${item.type}:${item.category}`);
    if (!categoryId) {
      throw new Error(`Missing category ${item.type} / ${item.category}`);
    }
    return {
      title: item.title,
      description: item.description ?? null,
      amount: item.amount,
      type: item.type,
      category_id: categoryId,
      transaction_date: item.transactionDate,
    };
  });

  if (rows.length > 0) {
    await knex('transactions').insert(rows);
  }
}
