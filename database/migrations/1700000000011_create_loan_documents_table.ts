import { BaseSchema } from '@adonisjs/lucid/schema';

export default class extends BaseSchema {
    protected tableName: string = 'loan_documents';

    public async up(): Promise<void> {
        this.schema.createTable(this.tableName, (table) => {
            table.uuid('id').primary().defaultTo(this.raw('uuidv7()'));

            // Guarantee documents (PDF or images). The file itself lives outside the public folder: it is only served to the back office.
            table.uuid('loan_id').notNullable().references('id').inTable('loans').onDelete('CASCADE');
            table.uuid('file_id').notNullable().references('id').inTable('files').onDelete('CASCADE');
            table.uuid('uploaded_by_id').nullable().references('id').inTable('users').onDelete('SET NULL');

            table.timestamp('created_at').notNullable();
            table.timestamp('updated_at').nullable();

            table.index(['loan_id']);
        });
    }

    public async down(): Promise<void> {
        this.schema.dropTable(this.tableName);
    }
}
