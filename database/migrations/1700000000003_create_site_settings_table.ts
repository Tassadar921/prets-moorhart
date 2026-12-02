import { BaseSchema } from '@adonisjs/lucid/schema';

export default class extends BaseSchema {
    protected tableName: string = 'site_settings';

    public async up(): Promise<void> {
        this.schema.createTable(this.tableName, (table) => {
            table.uuid('id').primary().defaultTo(this.raw('uuidv7()'));
            table.uuid('logo_file_id').nullable().references('id').inTable('files').onDelete('SET NULL');
            table.date('week_one_start').nullable();
            table.boolean('is_taxed').notNullable().defaultTo(false);
            table.string('tax_system', 20).notNullable().defaultTo('flat');

            table.timestamp('created_at').notNullable();
            table.timestamp('updated_at').nullable();
        });
    }

    public async down(): Promise<void> {
        this.schema.dropTable(this.tableName);
    }
}
