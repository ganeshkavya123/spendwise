import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('transactions', (table) => {
    table.increments('id').primary();
    table.string('title', 120).notNullable();
    table.text('description').nullable();
    table.decimal('amount', 12, 2).notNullable();
    table.string('type', 20).notNullable();
    table
      .integer('category_id')
      .notNullable()
      .references('id')
      .inTable('categories')
      .onDelete('RESTRICT')
      .onUpdate('CASCADE');
    table.date('transaction_date').notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(['transaction_date', 'type'], 'transactions_date_type_idx');
    table.index(['category_id'], 'transactions_category_idx');
  });

  await knex.raw(`
    ALTER TABLE transactions
    ADD CONSTRAINT transactions_type_check CHECK (type IN ('income', 'expense'))
  `);
  await knex.raw(`
    ALTER TABLE transactions
    ADD CONSTRAINT transactions_amount_check CHECK (amount > 0)
  `);
  await knex.raw(`
    ALTER TABLE transactions
    ADD CONSTRAINT transactions_title_check CHECK (char_length(btrim(title)) > 0)
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('transactions');
}
