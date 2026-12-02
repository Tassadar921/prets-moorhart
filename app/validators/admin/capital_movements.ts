import vine from '@vinejs/vine';
import CapitalMovementTypeEnum from '#types/enum/capital_movement_type_enum';

export const storeCapitalMovementValidator = vine.create({
    type: vine.enum(Object.values(CapitalMovementTypeEnum)),
    amount: vine.number().min(0.01).max(9_999_999_999),
    label: vine.string().trim().minLength(1).maxLength(255),
    occurredOn: vine
        .string()
        .trim()
        .regex(/^\d{4}-\d{2}-\d{2}$/),
});
