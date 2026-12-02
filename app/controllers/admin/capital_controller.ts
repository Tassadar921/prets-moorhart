import { type HttpContext } from '@adonisjs/core/http';
import { DateTime } from 'luxon';
import logger from '@adonisjs/core/services/logger';
import CapitalMovementRepository from '#repositories/capital_movement_repository';
import CapitalService from '#services/capital_service';
import CapitalMovementTypeEnum from '#types/enum/capital_movement_type_enum';
import { getWeekNumber } from '#helpers/game_week_helper';
import { gameToday } from '#helpers/loan_schedule_helper';
import { storeCapitalMovementValidator } from '#validators/admin/capital_movements';

export default class CapitalController {
    constructor(
        private readonly capitalMovementRepository: CapitalMovementRepository = new CapitalMovementRepository(),
        private readonly capitalService: CapitalService = new CapitalService(),
    ) {}

    public async index({ inertia }: HttpContext) {
        const [movements, overview] = await Promise.all([this.capitalMovementRepository.allWithAuthor(), this.capitalService.overview()]);

        return inertia.render('admin/capital/index', {
            overview,
            movements: movements.map((movement) => ({
                id: movement.id,
                type: movement.type as CapitalMovementTypeEnum,
                amount: Number(movement.amount),
                label: movement.label,
                occurredOn: movement.occurredOn.toISODate()!,
                weekNumber: getWeekNumber(movement.occurredOn),
                createdByUsername: movement.createdBy?.username ?? null,
            })),
            today: gameToday().toISODate()!,
        });
    }

    public async store({ request, response, session, i18n, auth }: HttpContext) {
        const data = await request.validateUsing(storeCapitalMovementValidator);
        const occurredOn = DateTime.fromISO(data.occurredOn, { zone: 'utc' });
        if (!occurredOn.isValid || occurredOn > gameToday()) {
            session.flash('error', i18n.t('messages.admin.capital.validation.invalidDate'));
            return response.redirect().back();
        }

        // Owners can't take out money that is lent or already promised to upcoming loans.
        if (data.type === CapitalMovementTypeEnum.WITHDRAWAL) {
            const { available } = await this.capitalService.overview();
            if (Math.round(data.amount * 100) > Math.round(available * 100)) {
                session.flash('error', i18n.t('messages.admin.capital.validation.notEnoughCash'));
                return response.redirect().back();
            }
        }

        try {
            await this.capitalMovementRepository.createMovement({ type: data.type, amount: data.amount, label: data.label, occurredOn, createdById: auth.user!.id });
            session.flash('success', i18n.t('messages.admin.capital.create.success'));
        } catch (e) {
            logger.error({ err: e }, 'capital.store failed');
            session.flash('error', i18n.t('messages.admin.capital.create.error'));
        }

        return response.redirect().back();
    }

    public async destroy({ params, response, session, i18n }: HttpContext) {
        try {
            await this.capitalMovementRepository.delete(params.id);
            session.flash('success', i18n.t('messages.admin.capital.destroy.success'));
        } catch (e) {
            logger.error({ err: e }, 'capital.destroy failed');
            session.flash('error', i18n.t('messages.admin.capital.destroy.error'));
        }

        return response.redirect().back();
    }
}
