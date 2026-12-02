import { BaseSchema } from '@adonisjs/lucid/schema';

export default class extends BaseSchema {
    protected tableName: string = 'loans';

    public async up(): Promise<void> {
        this.schema.createTable(this.tableName, (table) => {
            table.uuid('id').primary().defaultTo(this.raw('uuidv7()'));

            // The borrower is either an organization or an individual client (exactly one of the two). Neither can be
            // deleted while it has loans: the loan history must survive (disable it instead).
            table.uuid('organization_id').nullable().references('id').inTable('organizations').onDelete('RESTRICT');
            table.uuid('borrower_id').nullable().references('id').inTable('users').onDelete('RESTRICT');
            table.decimal('amount', 12, 2).notNullable();
            // Applied every week on what is still owed: the weekly installment is computed like a loan annuity.
            table.decimal('weekly_rate', 6, 3).notNullable().defaultTo(0);
            table.integer('duration_weeks').notNullable();
            table.date('start_date').notNullable();
            table.string('status', 20).notNullable().defaultTo('upcoming');
            // Entered already repaid (archive): no installment was recorded, it stays "repaid".
            table.boolean('archived').notNullable().defaultTo(false);
            // Guarantee: documents (loan_documents) and/or valuables left as a deposit, described here, worth at least the total due.
            table.string('collateral_description', 1024).nullable();
            table.decimal('collateral_value', 12, 2).nullable();
            table.text('note').nullable();
            table.uuid('created_by_id').nullable().references('id').inTable('users').onDelete('SET NULL');

            table.timestamp('created_at').notNullable();
            table.timestamp('updated_at').nullable();

            table.index(['status']);
        });

        this.defer(async (db) => {
            await db.rawQuery(`ALTER TABLE ${this.tableName} ADD CONSTRAINT loans_one_borrower CHECK ((organization_id IS NULL) <> (borrower_id IS NULL))`);
        });
    }

    public async down(): Promise<void> {
        this.schema.dropTable(this.tableName);
    }
}
