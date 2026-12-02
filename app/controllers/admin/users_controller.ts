import { type HttpContext } from '@adonisjs/core/http';
import logger from '@adonisjs/core/services/logger';
import UserRepository from '#repositories/user_repository';
import LoanRepository from '#repositories/loan_repository';
import OrganizationRepository from '#repositories/organization_repository';
import UserTransformer from '#transformers/user_transformer';
import OrganizationTransformer from '#transformers/organization_transformer';
import type OrganizationRoleEnum from '#types/enum/organization_role_enum';
import { isClientOrAuditor } from '#helpers/user_role_helper';
import { indexUserValidator, updateUserValidator, createUserValidator } from '#validators/admin/users';

export default class UsersController {
    constructor(
        private readonly userRepository: UserRepository = new UserRepository(),
        private readonly organizationRepository: OrganizationRepository = new OrganizationRepository(),
        private readonly loanRepository: LoanRepository = new LoanRepository(),
    ) {}

    public async index({ inertia, request }: HttpContext) {
        const { page, sort, dir, search, role, enabled } = await request.validateUsing(indexUserValidator);

        const currentSort = sort ?? 'createdAt';
        const currentDir = dir ?? 'desc';
        const currentPage = page ?? 1;

        const users = await this.userRepository.paginate({
            page: currentPage,
            perPage: 20,
            sort: currentSort,
            dir: currentDir,
            search,
            role,
            enabled,
        });

        return inertia.render('admin/users/index', {
            users: users.all().map((u) => new UserTransformer(u).toObject()),
            meta: {
                total: users.total,
                currentPage: users.currentPage,
                lastPage: users.lastPage,
                perPage: users.perPage,
            },
            filters: { search: search ?? '', sort: currentSort, dir: currentDir, role: role ?? 'all', enabled: enabled ?? 'all' },
        });
    }

    public async show({ inertia, params }: HttpContext) {
        const user = await this.userRepository.findOrFail(params.id);

        return inertia.render('admin/users/show', {
            targetUser: new UserTransformer(user).toObject(),
        });
    }

    public async update({ request, params, response, session, i18n }: HttpContext) {
        const data = await request.validateUsing(updateUserValidator);

        try {
            await this.userRepository.update(params.id, data);
            session.flash('success', i18n.t('messages.admin.users.update.success'));
        } catch (e) {
            logger.error({ err: e }, 'users.update failed');
            session.flash('error', i18n.t('messages.admin.users.update.error'));
        }

        return response.redirect().back();
    }

    public async create({ inertia }: HttpContext) {
        const organizations = await this.organizationRepository.allEnabled();

        return inertia.render('admin/users/create', {
            organizations: organizations.map((o) => new OrganizationTransformer(o).toObject()),
        });
    }

    public async store({ request, response, session, i18n }: HttpContext) {
        const data = await request.validateUsing(createUserValidator);

        try {
            if (await this.userRepository.findByDiscordId(data.discordId)) {
                session.flash('error', i18n.t('messages.admin.users.create.discordIdTaken'));
                return response.redirect().back();
            }

            let organizationId: string | null = null;
            let organizationRole: OrganizationRoleEnum | null = null;

            if (isClientOrAuditor(data.role) && (data.organizationMode === 'existing' || data.organizationMode === 'new')) {
                organizationRole = (data.organizationRole as OrganizationRoleEnum) ?? null;

                if (!organizationRole) {
                    session.flash('error', i18n.t('messages.admin.users.create.missingOrganization'));
                    return response.redirect().back();
                }

                if (data.organizationMode === 'existing') {
                    if (!data.organizationId || !(await this.organizationRepository.findEnabled(data.organizationId))) {
                        session.flash('error', i18n.t('messages.admin.users.create.missingOrganization'));
                        return response.redirect().back();
                    }

                    organizationId = data.organizationId;
                } else {
                    if (!data.organizationName) {
                        session.flash('error', i18n.t('messages.admin.users.create.missingOrganization'));
                        return response.redirect().back();
                    }

                    const organization = await this.organizationRepository.create({ name: data.organizationName });
                    organizationId = organization.id;
                }
            }

            await this.userRepository.create({
                discordId: data.discordId,
                username: data.username,
                role: data.role,
                organizationId,
                organizationRole,
            });

            session.flash('success', i18n.t('messages.admin.users.create.success'));
            return response.redirect().toRoute('admin.users.index');
        } catch (e) {
            logger.error({ err: e }, 'users.store failed');
            session.flash('error', i18n.t('messages.admin.users.create.error'));
            return response.redirect().back();
        }
    }

    public async destroy({ params, response, session, i18n, auth }: HttpContext) {
        try {
            if (auth.user?.id === params.id) {
                session.flash('error', i18n.t('messages.admin.users.destroy.self'));
                return response.redirect().toRoute('admin.users.index');
            }

            if (await this.loanRepository.existsForBorrower(params.id)) {
                session.flash('error', i18n.t('messages.admin.users.destroy.hasLoans'));
                return response.redirect().toRoute('admin.users.index');
            }

            await this.userRepository.delete(params.id);
            session.flash('success', i18n.t('messages.admin.users.destroy.success'));
        } catch (e) {
            logger.error({ err: e }, 'users.destroy failed');
            session.flash('error', i18n.t('messages.admin.users.destroy.error'));
        }

        return response.redirect().toRoute('admin.users.index');
    }
}
