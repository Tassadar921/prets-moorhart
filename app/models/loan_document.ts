import { LoanDocumentSchema } from '#database/schema';
import { belongsTo } from '@adonisjs/lucid/orm';
import type { BelongsTo } from '@adonisjs/lucid/types/relations';
import File from '#models/file';

export default class LoanDocument extends LoanDocumentSchema {
    @belongsTo(() => File, { foreignKey: 'fileId' })
    declare file: BelongsTo<typeof File>;
}
