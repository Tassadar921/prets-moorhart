import { BaseSchema } from '@adonisjs/lucid/schema';

export default class extends BaseSchema {
    protected tableName: string = 'weekly_tax_records';

    public async up(): Promise<void> {
        this.schema.createTable(this.tableName, (table) => {
            table.uuid('id').primary().defaultTo(this.raw('uuidv7()'));
            table.integer('week_number').notNullable().unique();
            table.decimal('weekly_tax', 10, 2).notNullable().defaultTo(0);
            table.integer('tax_rate').notNullable().defaultTo(0);
            table.integer('top_bracket_index').nullable();
            table.integer('top_bracket_rate').nullable();
            table.boolean('donation_reduction').notNullable().defaultTo(false);
            table.boolean('sponsorship_reduction').notNullable().defaultTo(false);
            table.boolean('privilege_reduction').notNullable().defaultTo(false);
            // Capital snapshot at the end of the week, frozen when the week is closed (see CapitalService).
            table.decimal('capital', 14, 2).nullable();
            table.decimal('outstanding', 14, 2).nullable();
            table.decimal('cash', 14, 2).nullable();

            table.timestamp('created_at').notNullable();
            table.timestamp('updated_at').nullable();
        });
    }

    public async down(): Promise<void> {
        this.schema.dropTable(this.tableName);
    }
}
