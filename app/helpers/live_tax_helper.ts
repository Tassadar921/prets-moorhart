import type FlatTax from '#models/flat_tax';
import type SiteSetting from '#models/site_setting';
import type TaxBracket from '#models/tax_bracket';
import type TaxTier from '#models/tax_tier';
import TaxSystemEnum from '#types/enum/tax_system_enum';
import { computeProgressiveTax, computeFullProgressiveTax, type TaxBracketInput } from '#helpers/progressive_tax_helper';

export function toTaxBracketInputs(rows: { upperBound: string | null; rate: number }[]): TaxBracketInput[] {
    return rows.map((row) => ({ upperBound: row.upperBound === null ? null : Number(row.upperBound), rate: row.rate }));
}

/** Tax of a week's profit under the tax system currently in effect (0 for an untaxed company). */
export function computeLiveTax(profit: number, siteSetting: SiteSetting, flatTax: FlatTax, taxBrackets: TaxBracket[], taxTiers: TaxTier[]): { weeklyTax: number; taxRate: number } {
    // Untaxed company: no tax at all, whatever the tax system left configured.
    if (!siteSetting.isTaxed) return { weeklyTax: 0, taxRate: 0 };

    let weeklyTax: number;

    if (siteSetting.taxSystem === TaxSystemEnum.PROGRESSIVE) {
        weeklyTax = computeProgressiveTax(profit, toTaxBracketInputs(taxBrackets));
    } else if (siteSetting.taxSystem === TaxSystemEnum.PROGRESSIVE_FULL) {
        weeklyTax = computeFullProgressiveTax(profit, toTaxBracketInputs(taxTiers));
    } else {
        // A loss is not taxed (and never gives tax back).
        return { weeklyTax: Math.max(0, profit) * (flatTax.rate / 100), taxRate: flatTax.rate };
    }

    const taxRate = profit > 0 ? Math.round((weeklyTax / profit) * 100) : 0;
    return { weeklyTax, taxRate };
}
