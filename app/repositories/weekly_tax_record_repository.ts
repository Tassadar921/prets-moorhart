import BaseRepository from '#repositories/base/base_repository';
import WeeklyTaxRecord from '#models/weekly_tax_record';

export default class WeeklyTaxRecordRepository extends BaseRepository<typeof WeeklyTaxRecord> {
    constructor() {
        super(WeeklyTaxRecord);
    }

    public async allByWeek(): Promise<Map<number, WeeklyTaxRecord>> {
        const records = await this.all();

        return new Map(records.map((record) => [record.weekNumber, record]));
    }
}
