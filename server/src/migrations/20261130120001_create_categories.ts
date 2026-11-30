import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('categories', (table) => {
    table.increments('id').primary();
    table.string('name', 40).notNullable();
    table.string('type', 20).notNullable();
    table.string('icon', 40).notNullable();
    table.string('color', 7).notNullable();
    table.boolean('is_default').notNullable().defaultTo(false);
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(['type'], 'categories_type_idx');
  });

  await knex.raw(`
    ALTER TABLE categories
    ADD CONSTRAINT categories_type_check CHECK (type IN ('income', 'expense'))
  `);
  await knex.raw(`
    ALTER TABLE categories
    ADD CONSTRAINT categories_name_check CHECK (char_length(btrim(name)) > 0)
  `);
  await knex.raw(`
    ALTER TABLE categories
    ADD CONSTRAINT categories_color_check CHECK (color ~ '^#[0-9A-Fa-f]{6}$')
  `);
  await knex.raw(`
    ALTER TABLE categories
    ADD CONSTRAINT categories_icon_check CHECK (char_length(icon) > 0)
  `);
  await knex.raw(`
    CREATE UNIQUE INDEX categories_name_type_unique
    ON categories (lower(name), type)
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('categories');
}
