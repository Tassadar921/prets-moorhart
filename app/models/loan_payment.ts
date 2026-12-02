import { LoanPaymentSchema } from '#database/schema';
import { belongsTo } from '@adonisjs/lucid/orm';
import type { BelongsTo } from '@adonisjs/lucid/types/relations';
import User from '#models/user';
import Loan from '#models/loan';

export default class LoanPayment extends LoanPaymentSchema {
    @belongsTo(() => Loan, { foreignKey: 'loanId' })
    declare loan: BelongsTo<typeof Loan>;

    @belongsTo(() => User, { foreignKey: 'recordedById' })
    declare recordedBy: BelongsTo<typeof User>;
}
