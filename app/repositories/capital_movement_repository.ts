import { type DateTime } from 'luxon';
import BaseRepository from '#repositories/base/base_repository';
import CapitalMovement from '#models/capital_movement';
import type CapitalMovementTypeEnum from '#types/enum/capital_movement_type_enum';

export default class CapitalMovementRepository extends BaseRepository<typeof CapitalMovement> {
    constructor() {
        super(CapitalMovement);
    }

    public async allWithAuthor(): Promise<CapitalMovement[]> {
        return CapitalMovement.query().preload('createdBy').orderBy('occurred_on', 'desc').orderBy('created_at', 'desc');
    }

    public async createMovement(data: { type: CapitalMovementTypeEnum; amount: number; label: string; occurredOn: DateTime; createdById: string }): Promise<CapitalMovement> {
        return CapitalMovement.create({ ...data, amount: data.amount.toFixed(2) });
    }

    public async delete(id: string): Promise<void> {
        const movement = await CapitalMovement.findOrFail(id);
        await movement.delete();
    }
}
