import { BaseSchema } from '@adonisjs/lucid/schema';

export default class extends BaseSchema {
    protected tableName: string = 'capital_movements';

    public async up(): Promise<void> {
        this.schema.createTable(this.tableName, (table) => {
            table.uuid('id').primary().defaultTo(this.raw('uuidv7()'));

            // Owners' contributions to and withdrawals from the capital (loans, payments, expenses and tax are tracked elsewhere).
            table.string('type', 20).notNullable();
            table.decimal('amount', 14, 2).notNullable();
            table.string('label', 255).notNullable();
            table.date('occurred_on').notNullable();
            table.uuid('created_by_id').nullable().references('id').inTable('users').onDelete('SET NULL');

            table.timestamp('created_at').notNullable();
            table.timestamp('updated_at').nullable();

            table.index(['occurred_on']);
        });
    }

    public async down(): Promise<void> {
        this.schema.dropTable(this.tableName);
    }
}
