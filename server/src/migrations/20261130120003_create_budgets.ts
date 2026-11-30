import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('budgets', (table) => {
    table.increments('id').primary();
    table
      .integer('category_id')
      .nullable()
      .references('id')
      .inTable('categories')
      .onDelete('RESTRICT')
      .onUpdate('CASCADE');
    table.decimal('amount', 12, 2).notNullable();
    table.integer('month').notNullable();
    table.integer('year').notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(['year', 'month'], 'budgets_period_idx');
  });

  await knex.raw(`
    ALTER TABLE budgets
    ADD CONSTRAINT budgets_amount_check CHECK (amount > 0)
  `);
  await knex.raw(`
    ALTER TABLE budgets
    ADD CONSTRAINT budgets_month_check CHECK (month BETWEEN 1 AND 12)
  `);
  await knex.raw(`
    ALTER TABLE budgets
    ADD CONSTRAINT budgets_year_check CHECK (year BETWEEN 2000 AND 2100)
  `);
  await knex.raw(`
    CREATE UNIQUE INDEX budgets_overall_month_unique
    ON budgets (month, year)
    WHERE category_id IS NULL
  `);
  await knex.raw(`
    CREATE UNIQUE INDEX budgets_category_month_unique
    ON budgets (category_id, month, year)
    WHERE category_id IS NOT NULL
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('budgets');
}
