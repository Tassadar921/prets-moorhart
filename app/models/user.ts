import { UserSchema } from '#database/schema';
import { belongsTo } from '@adonisjs/lucid/orm';
import type { BelongsTo } from '@adonisjs/lucid/types/relations';
import Organization from '#models/organization';

export default class User extends UserSchema {
    @belongsTo(() => Organization, { foreignKey: 'organizationId' })
    declare organization: BelongsTo<typeof Organization>;
}
