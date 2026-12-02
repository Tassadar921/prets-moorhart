import { LoanSchema } from '#database/schema';
import { belongsTo, hasMany } from '@adonisjs/lucid/orm';
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations';
import User from '#models/user';
import Organization from '#models/organization';
import LoanPayment from '#models/loan_payment';
import LoanDocument from '#models/loan_document';

export default class Loan extends LoanSchema {
    /** Individual borrower (null when an organization borrows). */
    @belongsTo(() => User, { foreignKey: 'borrowerId' })
    declare borrower: BelongsTo<typeof User>;

    /** Borrowing organization (null when an individual borrows). */
    @belongsTo(() => Organization, { foreignKey: 'organizationId' })
    declare organization: BelongsTo<typeof Organization>;

    @belongsTo(() => User, { foreignKey: 'createdById' })
    declare createdBy: BelongsTo<typeof User>;

    @hasMany(() => LoanPayment, { foreignKey: 'loanId' })
    declare payments: HasMany<typeof LoanPayment>;

    /** Guarantee documents. */
    @hasMany(() => LoanDocument, { foreignKey: 'loanId' })
    declare documents: HasMany<typeof LoanDocument>;
}
