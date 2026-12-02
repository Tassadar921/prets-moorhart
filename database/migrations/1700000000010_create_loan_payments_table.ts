import { BaseSchema } from '@adonisjs/lucid/schema';

export default class extends BaseSchema {
    protected tableName: string = 'loan_payments';

    public async up(): Promise<void> {
        this.schema.createTable(this.tableName, (table) => {
            table.uuid('id').primary().defaultTo(this.raw('uuidv7()'));

            table.uuid('loan_id').notNullable().references('id').inTable('loans').onDelete('CASCADE');
            // 1-based position of the weekly installment in the schedule (several payments may cover one installment).
            table.integer('installment_index').notNullable();
            table.decimal('amount', 12, 2).notNullable();
            // Game week the money came in: its interest share counts in that week's taxable profit.
            table.integer('week_number').notNullable();
            // Entered afterwards when recording an already running loan: only used for what is left to pay, never taxed.
            table.boolean('is_historical').notNullable().defaultTo(false);
            table.uuid('recorded_by_id').nullable().references('id').inTable('users').onDelete('SET NULL');

            table.timestamp('created_at').notNullable();
            table.timestamp('updated_at').nullable();

            table.index(['loan_id']);
            table.index(['week_number']);
        });
    }

    public async down(): Promise<void> {
        this.schema.dropTable(this.tableName);
    }
}
