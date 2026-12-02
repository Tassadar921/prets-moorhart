import { type HttpContext } from '@adonisjs/core/http';
import { DateTime } from 'luxon';
import logger from '@adonisjs/core/services/logger';
import FlatTaxRepository from '#repositories/flat_tax_repository';
import WeeklyTaxRecordRepository from '#repositories/weekly_tax_record_repository';
import SiteSettingRepository from '#repositories/site_setting_repository';
import TaxBracketRepository from '#repositories/tax_bracket_repository';
import TaxTierRepository from '#repositories/tax_tier_repository';
import WeeklyFinancialsService from '#services/weekly_financials_service';
import WeeklySnapshotService from '#services/weekly_snapshot_service';
import CapitalService, { type CapitalWeek } from '#services/capital_service';
import type WeeklyTaxRecord from '#models/weekly_tax_record';
import type TaxSystemEnum from '#types/enum/tax_system_enum';
import { GAME_TIMEZONE, getWeekNumber, getWeekRange } from '#helpers/game_week_helper';
import { findTopBracket } from '#helpers/progressive_tax_helper';
import { computeLiveTax, toTaxBracketInputs } from '#helpers/live_tax_helper';
import { updateFlatTaxValidator } from '#validators/admin/flat_tax';
import { storeWeeklyTaxRecordValidator } from '#validators/admin/weekly_tax_records';
import { updateTaxBracketsValidator } from '#validators/admin/tax_brackets';
import { updateTaxTiersValidator } from '#validators/admin/tax_tiers';

const MAX_WEEKS_IN_RECAP = 20;

/** The running week can be recorded (frozen) from its Saturday on: the 6th day of the Monday -> Sunday game week. */
const RECORDABLE_FROM_DAY_INDEX = 5;

function currentWeekRecordableFrom(currentWeek: number): DateTime {
    return getWeekRange(currentWeek).start.plus({ days: RECORDABLE_FROM_DAY_INDEX });
}

function canRecordCurrentWeek(currentWeek: number): boolean {
    const today = DateTime.fromISO(DateTime.now().setZone(GAME_TIMEZONE).toISODate()!, { zone: 'utc' });
    return today >= currentWeekRecordableFrom(currentWeek);
}

/** Shared validation for ordered tranche/tier lists: bounds must strictly increase, and only the last entry may be unbounded (null). */
function validateBracketOrdering(rows: { upperBound: number | null }[]): boolean {
    const hasInvalidNullPlacement = rows.some((row, index) => row.upperBound === null && index !== rows.length - 1);
    const isStrictlyIncreasing = rows.every((row, index) => {
        if (index === 0) return true;
        const previous = rows[index - 1];
        return previous.upperBound !== null && row.upperBound !== null ? row.upperBound > previous.upperBound : row.upperBound === null;
    });

    return !hasInvalidNullPlacement && isStrictlyIncreasing;
}

export default class DashboardController {
    constructor(
        private readonly flatTaxRepository: FlatTaxRepository = new FlatTaxRepository(),
        private readonly weeklyTaxRecordRepository: WeeklyTaxRecordRepository = new WeeklyTaxRecordRepository(),
        private readonly siteSettingRepository: SiteSettingRepository = new SiteSettingRepository(),
        private readonly taxBracketRepository: TaxBracketRepository = new TaxBracketRepository(),
        private readonly taxTierRepository: TaxTierRepository = new TaxTierRepository(),
        private readonly weeklyFinancialsService: WeeklyFinancialsService = new WeeklyFinancialsService(),
        private readonly weeklySnapshotService: WeeklySnapshotService = new WeeklySnapshotService(),
        private readonly capitalService: CapitalService = new CapitalService(),
    ) {}

    public async index({ inertia }: HttpContext) {
        const currentWeek = getWeekNumber(DateTime.now());

        const oldestWeek = Math.max(1, currentWeek - MAX_WEEKS_IN_RECAP + 1);
        const [financials, flatTax, siteSetting, taxBrackets, taxTiers, recordsByWeek, capitalSeries, capitalOverview] = await Promise.all([
            this.weeklyFinancialsService.allWeeks(),
            this.flatTaxRepository.get(),
            this.siteSettingRepository.get(),
            this.taxBracketRepository.all(),
            this.taxTierRepository.all(),
            this.weeklyTaxRecordRepository.allByWeek(),
            this.capitalService.weeklySeries(oldestWeek, currentWeek),
            this.capitalService.overview(),
        ]);

        const financialsByWeek = new Map(financials.map((entry) => [entry.weekNumber, entry]));
        const capitalByWeek = new Map(capitalSeries.map((entry) => [entry.weekNumber, entry]));

        const weeklyRecap = [];
        for (let weekNumber = currentWeek; weekNumber >= oldestWeek; weekNumber--) {
            const { start, end } = getWeekRange(weekNumber);
            const revenue = financialsByWeek.get(weekNumber)?.revenue ?? 0;
            const profit = financialsByWeek.get(weekNumber)?.profit ?? 0;
            const record = recordsByWeek.get(weekNumber);
            // Once a week has been recorded, its tax and rate are frozen at the value in effect at that time; only
            // un-recorded weeks (normally just the current one) reflect the live tax system, so changing the
            // rate/brackets/tiers never rewrites past weeks.
            const { weeklyTax, taxRate } = record ? { weeklyTax: Number(record.weeklyTax), taxRate: record.taxRate } : computeLiveTax(profit, siteSetting, flatTax, taxBrackets, taxTiers);
            const topBracket =
                record && record.topBracketIndex !== null && record.topBracketRate !== null
                    ? { index: record.topBracketIndex, rate: record.topBracketRate }
                    : findTopBracket(profit, toTaxBracketInputs(taxBrackets));
            weeklyRecap.push({
                weekNumber,
                startDate: start.toISODate()!,
                endDate: end.toISODate()!,
                revenue,
                profit,
                weeklyTax,
                taxRate,
                topBracket,
                reductions: record ? { donation: record.donationReduction, sponsorship: record.sponsorshipReduction, privilege: record.privilegeReduction } : null,
                ...this.capitalOf(weekNumber, capitalByWeek, record),
            });
        }

        return inertia.render('admin/dashboard', {
            weeklyRecap,
            flatTaxRate: flatTax.rate,
            isTaxed: siteSetting.isTaxed,
            taxSystem: siteSetting.taxSystem as TaxSystemEnum,
            taxBrackets: taxBrackets.map((bracket) => ({ upperBound: bracket.upperBound === null ? null : Number(bracket.upperBound), rate: bracket.rate })),
            taxTiers: taxTiers.map((tier) => ({ upperBound: tier.upperBound === null ? null : Number(tier.upperBound), rate: tier.rate })),
            canRecordCurrentWeek: canRecordCurrentWeek(currentWeek),
            currentWeekRecordableFrom: currentWeekRecordableFrom(currentWeek).toISODate()!,
            capitalOverview,
        });
    }

    /** A closed week shows its frozen capital; the others follow the live figures. */
    private capitalOf(weekNumber: number, capitalByWeek: Map<number, CapitalWeek>, record: WeeklyTaxRecord | undefined) {
        const live = capitalByWeek.get(weekNumber);
        const frozen = record && record.capital !== null;
        return {
            capital: frozen ? Number(record.capital) : (live?.capital ?? 0),
            outstanding: frozen ? Number(record.outstanding) : (live?.outstanding ?? 0),
            cash: frozen ? Number(record.cash) : (live?.cash ?? 0),
            netContributions: live?.netContributions ?? 0,
            hasActivity: live?.hasActivity ?? false,
            capitalFrozen: !!frozen,
        };
    }

    public async updateFlatTax({ request, response, session, i18n }: HttpContext) {
        const { rate } = await request.validateUsing(updateFlatTaxValidator);

        try {
            await this.flatTaxRepository.update(rate);
            session.flash('success', i18n.t('messages.admin.dashboard.flatTax.update.success'));
        } catch (e) {
            logger.error({ err: e }, 'dashboard.updateFlatTax failed');
            session.flash('error', i18n.t('messages.admin.dashboard.flatTax.update.error'));
        }

        return response.redirect().back();
    }

    public async updateTaxBrackets({ request, response, session, i18n }: HttpContext) {
        const { brackets } = await request.validateUsing(updateTaxBracketsValidator);

        if (!validateBracketOrdering(brackets)) {
            session.flash('error', i18n.t('messages.admin.dashboard.taxBrackets.update.invalid'));
            return response.redirect().back();
        }

        try {
            await this.taxBracketRepository.replaceAll(brackets);
            session.flash('success', i18n.t('messages.admin.dashboard.taxBrackets.update.success'));
        } catch (e) {
            logger.error({ err: e }, 'dashboard.updateTaxBrackets failed');
            session.flash('error', i18n.t('messages.admin.dashboard.taxBrackets.update.error'));
        }

        return response.redirect().back();
    }

    public async updateTaxTiers({ request, response, session, i18n }: HttpContext) {
        const { tiers } = await request.validateUsing(updateTaxTiersValidator);

        if (!validateBracketOrdering(tiers)) {
            session.flash('error', i18n.t('messages.admin.dashboard.taxTiers.update.invalid'));
            return response.redirect().back();
        }

        try {
            await this.taxTierRepository.replaceAll(tiers);
            session.flash('success', i18n.t('messages.admin.dashboard.taxTiers.update.success'));
        } catch (e) {
            logger.error({ err: e }, 'dashboard.updateTaxTiers failed');
            session.flash('error', i18n.t('messages.admin.dashboard.taxTiers.update.error'));
        }

        return response.redirect().back();
    }

    public async storeWeeklyTaxRecord({ request, response, session, i18n }: HttpContext) {
        const { weekNumber: requestedWeek, donationReduction, sponsorshipReduction, privilegeReduction } = await request.validateUsing(storeWeeklyTaxRecordValidator);
        const currentWeek = getWeekNumber(DateTime.now());
        // Past weeks may be recorded afterwards (catch-up); future weeks are still open and cannot be frozen.
        const weekNumber = requestedWeek ?? currentWeek;
        if (weekNumber > currentWeek) {
            session.flash('error', i18n.t('messages.admin.dashboard.weeklyTaxRecord.store.invalidWeek'));
            return response.redirect().back();
        }
        if (weekNumber === currentWeek && !canRecordCurrentWeek(currentWeek)) {
            session.flash('error', i18n.t('messages.admin.dashboard.weeklyTaxRecord.store.tooEarly'));
            return response.redirect().back();
        }

        try {
            const { updated } = await this.weeklySnapshotService.record(weekNumber, { donation: donationReduction, sponsorship: sponsorshipReduction, privilege: privilegeReduction });
            session.flash('success', i18n.t(updated ? 'messages.admin.dashboard.weeklyTaxRecord.store.updated' : 'messages.admin.dashboard.weeklyTaxRecord.store.success'));
        } catch (e) {
            logger.error({ err: e }, 'dashboard.storeWeeklyTaxRecord failed');
            session.flash('error', i18n.t('messages.admin.dashboard.weeklyTaxRecord.store.error'));
        }

        return response.redirect().back();
    }
}
