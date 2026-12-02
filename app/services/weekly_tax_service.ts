import FlatTaxRepository from '#repositories/flat_tax_repository';
import SiteSettingRepository from '#repositories/site_setting_repository';
import TaxBracketRepository from '#repositories/tax_bracket_repository';
import TaxTierRepository from '#repositories/tax_tier_repository';
import WeeklyTaxRecordRepository from '#repositories/weekly_tax_record_repository';
import WeeklyFinancialsService from '#services/weekly_financials_service';
import { computeLiveTax } from '#helpers/live_tax_helper';

/** Tax owed per week: frozen for closed weeks, computed with the tax system in effect for the others. */
export default class WeeklyTaxService {
    constructor(
        private readonly weeklyFinancialsService: WeeklyFinancialsService = new WeeklyFinancialsService(),
        private readonly weeklyTaxRecordRepository: WeeklyTaxRecordRepository = new WeeklyTaxRecordRepository(),
        private readonly siteSettingRepository: SiteSettingRepository = new SiteSettingRepository(),
        private readonly flatTaxRepository: FlatTaxRepository = new FlatTaxRepository(),
        private readonly taxBracketRepository: TaxBracketRepository = new TaxBracketRepository(),
        private readonly taxTierRepository: TaxTierRepository = new TaxTierRepository(),
    ) {}

    public async taxByWeek(): Promise<Map<number, number>> {
        const [financials, records, siteSetting, flatTax, taxBrackets, taxTiers] = await Promise.all([
            this.weeklyFinancialsService.allWeeks(),
            this.weeklyTaxRecordRepository.allByWeek(),
            this.siteSettingRepository.get(),
            this.flatTaxRepository.get(),
            this.taxBracketRepository.all(),
            this.taxTierRepository.all(),
        ]);

        const taxes = new Map<number, number>();
        for (const { weekNumber, profit } of financials) {
            taxes.set(weekNumber, computeLiveTax(profit, siteSetting, flatTax, taxBrackets, taxTiers).weeklyTax);
        }
        for (const [weekNumber, record] of records) {
            taxes.set(weekNumber, Number(record.weeklyTax));
        }
        return taxes;
    }
}
