import BaseRepository from '#repositories/base/base_repository';
import FlatTax from '#models/flat_tax';

export default class FlatTaxRepository extends BaseRepository<typeof FlatTax> {
    constructor() {
        super(FlatTax);
    }

    public async get(): Promise<FlatTax> {
        return FlatTax.firstOrCreate({}, { rate: 0 });
    }

    public async update(rate: number): Promise<FlatTax> {
        const tax = await this.get();
        tax.rate = rate;
        await tax.save();
        return tax;
    }
}
