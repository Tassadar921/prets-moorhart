import vine from '@vinejs/vine';

export const updateFlatTaxValidator = vine.create({
    rate: vine.number().min(0).max(100).withoutDecimals(),
});
