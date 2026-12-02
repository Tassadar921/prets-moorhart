import FlatTaxRepository from '#repositories/flat_tax_repository';
import SiteSettingRepository from '#repositories/site_setting_repository';
import TaxBracketRepository from '#repositories/tax_bracket_repository';
import TaxTierRepository from '#repositories/tax_tier_repository';
import WeeklyTaxRecordRepository from '#repositories/weekly_tax_record_repository';
import WeeklyFinancialsService from '#services/weekly_financials_service';
import CapitalService from '#services/capital_service';
import TaxSystemEnum from '#types/enum/tax_system_enum';
import { applyTaxReductions, findTopBracket, type TaxReductionFlags } from '#helpers/progressive_tax_helper';
import { computeLiveTax, toTaxBracketInputs } from '#helpers/live_tax_helper';

/**
 * Closes a week: freezes its tax (with the county-registry reductions) and its capital, so that later changes to the
 * tax system or to past data never rewrite it. Closing a week again refreshes its snapshot.
 */
export default class WeeklySnapshotService {
    constructor(
        private readonly weeklyTaxRecordRepository: WeeklyTaxRecordRepository = new WeeklyTaxRecordRepository(),
        private readonly weeklyFinancialsService: WeeklyFinancialsService = new WeeklyFinancialsService(),
        private readonly siteSettingRepository: SiteSettingRepository = new SiteSettingRepository(),
        private readonly flatTaxRepository: FlatTaxRepository = new FlatTaxRepository(),
        private readonly taxBracketRepository: TaxBracketRepository = new TaxBracketRepository(),
        private readonly taxTierRepository: TaxTierRepository = new TaxTierRepository(),
        private readonly capitalService: CapitalService = new CapitalService(),
    ) {}

    /** Returns whether the week had already been closed. */
    public async record(weekNumber: number, requestedReductions: Partial<TaxReductionFlags>): Promise<{ updated: boolean }> {
        const existing = await this.weeklyTaxRecordRepository.findOneBy({ weekNumber });

        const [{ profit }, flatTax, siteSetting, taxBrackets, taxTiers] = await Promise.all([
            this.weeklyFinancialsService.forWeek(weekNumber),
            this.flatTaxRepository.get(),
            this.siteSettingRepository.get(),
            this.taxBracketRepository.all(),
            this.taxTierRepository.all(),
        ]);

        const { weeklyTax: baseTax } = computeLiveTax(profit, siteSetting, flatTax, taxBrackets, taxTiers);

        // County-registry tax reductions only make sense under the marginal brackets system.
        const isBracketSystem = siteSetting.isTaxed && siteSetting.taxSystem === TaxSystemEnum.PROGRESSIVE;
        const reductions: TaxReductionFlags = {
            donation: isBracketSystem && !!requestedReductions.donation,
            sponsorship: isBracketSystem && !!requestedReductions.sponsorship,
            privilege: isBracketSystem && !!requestedReductions.privilege,
        };
        const weeklyTax = Math.round(applyTaxReductions(baseTax, reductions) * 100) / 100;
        const taxRate = profit > 0 ? Math.round((weeklyTax / profit) * 100) : 0;
        const topBracket = isBracketSystem ? findTopBracket(profit, toTaxBracketInputs(taxBrackets)) : null;

        // The capital is taken with this week's tax as it is being frozen.
        const capital = await this.capitalService.forWeek(weekNumber, new Map([[weekNumber, weeklyTax]]));

        const record = {
            weekNumber,
            weeklyTax: weeklyTax.toFixed(2),
            taxRate,
            topBracketIndex: topBracket?.index ?? null,
            topBracketRate: topBracket?.rate ?? null,
            donationReduction: reductions.donation,
            sponsorshipReduction: reductions.sponsorship,
            privilegeReduction: reductions.privilege,
            capital: capital.capital.toFixed(2),
            outstanding: capital.outstanding.toFixed(2),
            cash: capital.cash.toFixed(2),
        };
        if (existing) {
            await existing.merge(record).save();
        } else {
            await this.weeklyTaxRecordRepository.create(record);
        }
        return { updated: !!existing };
    }
}
