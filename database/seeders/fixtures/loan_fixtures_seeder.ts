import { BaseSeeder } from '@adonisjs/lucid/seeders';
import { DateTime } from 'luxon';
import Organization from '#models/organization';
import LoanPayment from '#models/loan_payment';
import User from '#models/user';
import UserRepository from '#repositories/user_repository';
import LoanRepository from '#repositories/loan_repository';
import SiteSettingRepository from '#repositories/site_setting_repository';
import FlatTaxRepository from '#repositories/flat_tax_repository';
import UserRoleEnum from '#types/enum/user_role_enum';
import FileRepository from '#repositories/file_repository';
import CapitalMovementRepository from '#repositories/capital_movement_repository';
import CompanyExpenseRepository from '#repositories/company_expense_repository';
import WeeklySnapshotService from '#services/weekly_snapshot_service';
import CapitalMovementTypeEnum from '#types/enum/capital_movement_type_enum';
import { privateFilePath } from '#helpers/file_storage_helper';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import TaxSystemEnum from '#types/enum/tax_system_enum';
import { computeLoanSchedule, gameToday, installmentDueDate } from '#helpers/loan_schedule_helper';
import { getWeekNumber, getWeekRange } from '#helpers/game_week_helper';

/**
 * Demo data for the loans module, development only and only on request (`make db-fixtures`):
 *   FIXTURES=1 node ace db:seed --files ./database/seeders/fixtures/loan_fixtures_seeder.ts
 * Moves week 1 so that today falls in week 4, turns the 10 % flat tax on, and creates 5 organizations and
 * 5 independent clients (high weekly rates, 8 to 20 %) with upcoming, ongoing (on time, late, partial), repaid, archived and cancelled loans,
 * the owners' contributions and a withdrawal, a few expenses, and weeks 1 to 3 closed (tax and capital frozen).
 * Restart the app afterwards so it reloads the week-1 date.
 */

/** A payment: installment, amount (default: the full installment), and when it came in (game week, or 'historical'). */
type Payment = { installment: number; amount?: number; paidWeek: number | 'historical' };

type LoanFixture = {
    borrower: string;
    amount: number;
    weeklyRate: number;
    durationWeeks: number;
    /** Days from today (negative: in the past). */
    startOffsetDays: number;
    payments?: Payment[];
    archived?: boolean;
    cancelled?: boolean;
    note?: string;
    /** Valuables left as a deposit (their value is set to ~125 % of the total due). */
    collateral?: string;
    /** Title of a generated PDF guarantee document. */
    document?: string;
};

const ORGANIZATIONS = ['Scierie du Val-Gelé', 'Forge de Pierre-Noire', 'Comptoir des Trois Rivières', "Mine d'Argent-Creux", 'Auberge du Corbeau Gris'];
const CLIENTS = ['Aldric Venn', 'Brynja Haldorsdottir', 'Cassius Merel', 'Daro Ilvane', 'Eira Fjellstad'];

/** Owners' contributions (+) and withdrawals (−): days from today, amount, label. */
const CAPITAL_MOVEMENTS: { offsetDays: number; amount: number; label: string }[] = [
    { offsetDays: -62, amount: 12000, label: 'Apport initial de la maison Moorhart' },
    { offsetDays: -16, amount: 2500, label: 'Apport complémentaire des associés' },
    { offsetDays: -6, amount: -800, label: 'Prélèvement des propriétaires' },
];

/** Expenses: game week, title, label, amount. */
const EXPENSES: { week: number; title: string; label: string; amount: number }[] = [
    ...[1, 2, 3, 4].map((week) => ({ week, title: 'Gages du commis', label: 'Tenue des registres et encaissements', amount: 60 })),
    { week: 1, title: 'Coffre-fort', label: "Achat et pose d'un coffre au comptoir", amount: 250 },
    { week: 3, title: 'Registre du comté', label: "Frais d'enregistrement des contrats", amount: 120 },
];

/** Weeks closed in the fixtures: their tax and capital are frozen, week 4 (current) stays live. */
const CLOSED_WEEKS = [1, 2, 3];

// Today is Wednesday of week 4: week 1 started 23 days ago (Monday).
const LOANS: LoanFixture[] = [
    // Started before week 1: two installments paid before the loan was entered, then one per week, the last one late.
    {
        borrower: 'Scierie du Val-Gelé',
        amount: 1000,
        weeklyRate: 12,
        durationWeeks: 6,
        startOffsetDays: -44,
        payments: [
            { installment: 1, paidWeek: 'historical' },
            { installment: 2, paidWeek: 'historical' },
            { installment: 3, paidWeek: 1 },
            { installment: 4, paidWeek: 2 },
            { installment: 5, paidWeek: 3 },
        ],
        note: 'Achat de lames neuves pour la scie.',
        collateral: "Deux charrettes à bœufs et l'attelage complet, entreposés au relais de Rivebois.",
    },
    // Started in week 1, on time, partial payment this week.
    {
        borrower: 'Forge de Pierre-Noire',
        amount: 2000,
        weeklyRate: 10,
        durationWeeks: 4,
        startOffsetDays: -23,
        payments: [
            { installment: 1, paidWeek: 2 },
            { installment: 2, paidWeek: 3 },
            { installment: 3, amount: 200, paidWeek: 4 },
        ],
        document: 'Reconnaissance de dette - Forge de Pierre-Noire',
    },
    // Interest-free, repaid early this week.
    {
        borrower: 'Comptoir des Trois Rivières',
        amount: 1500,
        weeklyRate: 0,
        durationWeeks: 3,
        startOffsetDays: -16,
        payments: [
            { installment: 1, paidWeek: 3 },
            { installment: 2, paidWeek: 4 },
            { installment: 3, paidWeek: 4 },
        ],
        note: 'Prêt à taux zéro (geste commercial).',
        collateral: "Stock de 40 rouleaux de soie de Haute-Roche et un coffre d'épices scellé.",
    },
    // Repaid long ago: archive.
    {
        borrower: "Mine d'Argent-Creux",
        amount: 5000,
        weeklyRate: 8,
        durationWeeks: 8,
        startOffsetDays: -92,
        archived: true,
        note: 'Ancien prêt, saisi pour archive.',
        collateral: "Titre de propriété d'une galerie de la mine (rendu au remboursement).",
    },
    // Ongoing loan of the same mine, started in week 2, one installment paid.
    {
        borrower: "Mine d'Argent-Creux",
        amount: 3000,
        weeklyRate: 9,
        durationWeeks: 10,
        startOffsetDays: -14,
        payments: [{ installment: 1, paidWeek: 3 }],
        collateral: "Lingots d'argent marqués du sceau de la mine (12 pièces) et une balance de changeur en laiton.",
        document: "Contrat de prêt - Mine d'Argent-Creux",
    },
    // Starts in two weeks.
    {
        borrower: 'Auberge du Corbeau Gris',
        amount: 800,
        weeklyRate: 12,
        durationWeeks: 4,
        startOffsetDays: 12,
        collateral: "Argenterie de l'auberge : 24 couverts, 2 chandeliers et une soupière gravée.",
    },
    // Cancelled before it started.
    {
        borrower: 'Auberge du Corbeau Gris',
        amount: 1200,
        weeklyRate: 12,
        durationWeeks: 6,
        startOffsetDays: -12,
        cancelled: true,
        note: 'Annulé à la demande du client.',
        collateral: 'Tonneaux de vin de Cyrodiil (8) déposés à la cave Moorhart.',
    },

    // Starts today.
    { borrower: 'Aldric Venn', amount: 300, weeklyRate: 15, durationWeeks: 3, startOffsetDays: 0, collateral: "Épée longue elfique à garde d'ébène, avec son fourreau." },
    // Started before week 1: one installment paid before it was entered, a partial one in week 3, then nothing (late).
    {
        borrower: 'Brynja Haldorsdottir',
        amount: 600,
        weeklyRate: 12,
        durationWeeks: 5,
        startOffsetDays: -30,
        payments: [
            { installment: 1, paidWeek: 'historical' },
            { installment: 2, amount: 50, paidWeek: 3 },
        ],
        note: 'Relancer : deux hebdalités en retard.',
        collateral: 'Collier de perles de Solitude et un manteau doublé de fourrure de renard.',
    },
    // Started in week 3, first installment paid.
    {
        borrower: 'Cassius Merel',
        amount: 400,
        weeklyRate: 15,
        durationWeeks: 2,
        startOffsetDays: -9,
        payments: [{ installment: 1, paidWeek: 4 }],
        collateral: "Bague en or sertie d'un rubis et une broche en argent.",
    },
    // Starts in three weeks.
    { borrower: 'Daro Ilvane', amount: 1200, weeklyRate: 10, durationWeeks: 6, startOffsetDays: 19, collateral: "Arc composite de chasse, carquois et une peau d'ours blanc tannée." },
    // Started in week 1, fully repaid.
    {
        borrower: 'Eira Fjellstad',
        amount: 250,
        weeklyRate: 20,
        durationWeeks: 2,
        startOffsetDays: -21,
        payments: [
            { installment: 1, paidWeek: 3 },
            { installment: 2, paidWeek: 4 },
        ],
        collateral: "Luth en bois d'érable incrusté de nacre.",
    },
];

/** A one-page PDF with a few lines of text (Latin-1), standing for a scanned guarantee document. */
function samplePdf(lines: string[]): Buffer {
    const escape = (text: string) => text.replace(/[\\()]/g, (char) => `\\${char}`);
    const content = ['BT', '/F1 14 Tf', '60 780 Td', '20 TL', ...lines.map((line) => `(${escape(line)}) '`), 'ET'].join('\n');
    const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
        `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`,
    ];
    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [];
    objects.forEach((object, index) => {
        offsets.push(Buffer.byteLength(pdf, 'latin1'));
        pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
    });
    const xref = Buffer.byteLength(pdf, 'latin1');
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}`;
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Buffer.from(pdf, 'latin1');
}

export default class extends BaseSeeder {
    public static environment = ['development'];

    public async run(): Promise<void> {
        // A plain `db:seed` also picks this file up: only run when asked for.
        if (process.env.FIXTURES !== '1' || (await Organization.findBy('name', ORGANIZATIONS[0]))) {
            return;
        }

        const today = gameToday();
        await new SiteSettingRepository().updateWeekOneStart(today.minus({ weeks: 3 }).startOf('week'));
        await new SiteSettingRepository().updateIsTaxed(true);
        await new SiteSettingRepository().updateTaxSystem(TaxSystemEnum.FLAT);
        await new FlatTaxRepository().update(10);

        const userRepository = new UserRepository();
        const loanRepository = new LoanRepository();
        const admin = await User.query().where('role', UserRoleEnum.ADMIN).orderBy('created_at', 'asc').firstOrFail();

        const organizations = new Map<string, string>();
        for (const name of ORGANIZATIONS) {
            const organization = await Organization.create({ name, enabled: true });
            organizations.set(name, organization.id);
        }
        const clients = new Map<string, string>();
        for (const [position, username] of CLIENTS.entries()) {
            const client = await userRepository.create({ discordId: `fixture-client-${position + 1}`, username, role: UserRoleEnum.CLIENT });
            clients.set(username, client.id);
        }

        for (const fixture of LOANS) {
            const startDate = today.plus({ days: fixture.startOffsetDays });
            const terms = { amount: fixture.amount, weeklyRate: fixture.weeklyRate, durationWeeks: fixture.durationWeeks };
            const { installment, totalDue } = computeLoanSchedule(terms);
            const payments = fixture.payments ?? [];

            const loan = await loanRepository.createLoan(
                {
                    ...terms,
                    organizationId: organizations.get(fixture.borrower) ?? null,
                    borrowerId: clients.get(fixture.borrower) ?? null,
                    startDate,
                    note: fixture.note ?? null,
                    collateralDescription: fixture.collateral ?? null,
                    collateralValue: fixture.collateral ? Math.ceil((totalDue * 1.25) / 100) * 100 : null,
                },
                {
                    createdById: admin.id,
                    archived: !!fixture.archived,
                    documentFileIds: fixture.document
                        ? [
                              await this.createDocument(fixture.document, [
                                  fixture.borrower,
                                  `Montant : ${fixture.amount} s`,
                                  `Taux : ${fixture.weeklyRate} % par semaine, ${fixture.durationWeeks} semaines`,
                                  `Total dû : ${totalDue} s`,
                                  'Signé devant la maison Moorhart.',
                              ]),
                          ]
                        : [],
                    historicalPayments: payments
                        .filter((payment) => payment.paidWeek === 'historical')
                        .map((payment) => ({
                            installmentIndex: payment.installment,
                            amount: payment.amount ?? installment,
                            weekNumber: getWeekNumber(installmentDueDate(startDate, payment.installment)),
                        })),
                },
            );

            for (const payment of payments) {
                if (payment.paidWeek === 'historical') continue;
                await loanRepository.addPayment(loan.id, {
                    installmentIndex: payment.installment,
                    amount: payment.amount ?? installment,
                    weekNumber: payment.paidWeek,
                    isHistorical: false,
                    recordedById: admin.id,
                });
                // Date the payment inside the week it came in (today for the current week).
                const paidAt = payment.paidWeek === getWeekNumber(DateTime.now()) ? DateTime.now() : getWeekRange(payment.paidWeek).start.plus({ days: 2, hours: 19 });
                const last = await LoanPayment.query().where('loanId', loan.id).orderBy('created_at', 'desc').firstOrFail();
                last.createdAt = paidAt;
                await last.save();
            }

            if (fixture.cancelled) {
                await loanRepository.setCancelled(loan.id, true);
            }
        }

        const capitalMovementRepository = new CapitalMovementRepository();
        for (const movement of CAPITAL_MOVEMENTS) {
            await capitalMovementRepository.createMovement({
                type: movement.amount > 0 ? CapitalMovementTypeEnum.DEPOSIT : CapitalMovementTypeEnum.WITHDRAWAL,
                amount: Math.abs(movement.amount),
                label: movement.label,
                occurredOn: today.plus({ days: movement.offsetDays }),
                createdById: admin.id,
            });
        }

        const companyExpenseRepository = new CompanyExpenseRepository();
        for (const expense of EXPENSES) {
            await companyExpenseRepository.create({ weekNumber: expense.week, title: expense.title, label: expense.label, amount: expense.amount.toFixed(2) });
        }

        const weeklySnapshotService = new WeeklySnapshotService();
        for (const week of CLOSED_WEEKS) {
            await weeklySnapshotService.record(week, {});
        }
    }

    private async createDocument(title: string, lines: string[]): Promise<string> {
        const path = `loan_documents/${randomUUID()}.pdf`;
        const buffer = samplePdf([title, '', ...lines]);
        await mkdir(dirname(privateFilePath(path)), { recursive: true });
        await writeFile(privateFilePath(path), buffer);
        const file = await new FileRepository().create({ path, originalName: `${title}.pdf`, mimeType: 'application/pdf', size: buffer.length });
        return file.id;
    }
}
