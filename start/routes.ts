import router from '@adonisjs/core/services/router';
import transmit from '@adonisjs/transmit/services/main';
import { middleware } from '#start/kernel';
import { controllers } from '#generated/controllers';
import { discordAuthThrottle } from '#start/limiter';
import UserRoleEnum from '#types/enum/user_role_enum';
import OrganizationRoleEnum from '#types/enum/organization_role_enum';

transmit.registerRoutes((route) => {
    if (route.getPattern() === '__transmit/events') {
        route.middleware(middleware.auth());
    }
});

router.get('/', [controllers.Home, 'index']).as('home').use(middleware.auth());

const organizationManage = middleware.organization({ roles: [OrganizationRoleEnum.OWNER, OrganizationRoleEnum.ADMIN] });
const organizationOwnerOnly = middleware.organization({ roles: [OrganizationRoleEnum.OWNER] });

router.get('/organization', [controllers.Organization, 'show']).as('organization.show').use(middleware.auth()).use(organizationManage);
router.post('/organization/members', [controllers.Organization, 'storeMember']).as('organization.members.store').use(middleware.auth()).use(organizationManage);
router.delete('/organization/members/:id', [controllers.Organization, 'destroyMember']).as('organization.members.destroy').use(middleware.auth()).use(organizationManage);
router.patch('/organization/members/:id/role', [controllers.Organization, 'updateMemberRole']).as('organization.members.updateRole').use(middleware.auth()).use(organizationOwnerOnly);

router.on('/login').renderInertia('auth/login', {}).as('login').use(middleware.guest());
router.get('/auth/discord/redirect', [controllers.Auth, 'discordRedirect']).as('auth.discord.redirect').use(middleware.guest()).use(discordAuthThrottle);
router.get('/auth/discord/callback', [controllers.Auth, 'discordCallback']).as('auth.discord.callback').use(discordAuthThrottle);
router.delete('/logout', [controllers.Auth, 'logout']).as('auth.logout').use(middleware.auth());

// Back office: owners (admin) read and write, auditors read only.
const readOnly = middleware.admin({ roles: [UserRoleEnum.ADMIN, UserRoleEnum.AUDITOR] });
const adminOnly = middleware.admin({ roles: [UserRoleEnum.ADMIN] });

router
    .group((): void => {
        router.get('/', [controllers.admin.Dashboard, 'index']).as('admin.dashboard').use(readOnly);
        router.put('/flat-tax', [controllers.admin.Dashboard, 'updateFlatTax']).as('admin.dashboard.flatTax.update').use(adminOnly);
        router.put('/tax-brackets', [controllers.admin.Dashboard, 'updateTaxBrackets']).as('admin.dashboard.taxBrackets.update').use(adminOnly);
        router.put('/tax-tiers', [controllers.admin.Dashboard, 'updateTaxTiers']).as('admin.dashboard.taxTiers.update').use(adminOnly);
        router.post('/weekly-tax-records', [controllers.admin.Dashboard, 'storeWeeklyTaxRecord']).as('admin.dashboard.weeklyTaxRecord.store').use(adminOnly);

        router.get('/capital', [controllers.admin.Capital, 'index']).as('admin.capital.index').use(readOnly);
        router.post('/capital', [controllers.admin.Capital, 'store']).as('admin.capital.store').use(adminOnly);
        router.delete('/capital/:id', [controllers.admin.Capital, 'destroy']).as('admin.capital.destroy').use(adminOnly);

        router.get('/loans', [controllers.admin.Loans, 'index']).as('admin.loans.index').use(readOnly);
        router.get('/loans/create', [controllers.admin.Loans, 'create']).as('admin.loans.create').use(adminOnly);
        router.post('/loans', [controllers.admin.Loans, 'store']).as('admin.loans.store').use(adminOnly);
        router.get('/loans/:id', [controllers.admin.Loans, 'show']).as('admin.loans.show').use(readOnly);
        router.put('/loans/:id', [controllers.admin.Loans, 'update']).as('admin.loans.update').use(adminOnly);
        router.delete('/loans/:id', [controllers.admin.Loans, 'destroy']).as('admin.loans.destroy').use(adminOnly);
        router.put('/loans/:id/cancel', [controllers.admin.Loans, 'cancel']).as('admin.loans.cancel').use(adminOnly);
        router.post('/loans/:id/payments', [controllers.admin.Loans, 'storePayment']).as('admin.loans.payments.store').use(adminOnly);
        router.delete('/loans/:id/payments/:paymentId', [controllers.admin.Loans, 'destroyPayment']).as('admin.loans.payments.destroy').use(adminOnly);
        router.post('/loans/:id/documents', [controllers.admin.Loans, 'storeDocuments']).as('admin.loans.documents.store').use(adminOnly);
        router.get('/loans/:id/documents/:documentId', [controllers.admin.Loans, 'showDocument']).as('admin.loans.documents.show').use(readOnly);
        router.delete('/loans/:id/documents/:documentId', [controllers.admin.Loans, 'destroyDocument']).as('admin.loans.documents.destroy').use(adminOnly);

        router.get('/expenses', [controllers.admin.CompanyExpenses, 'index']).as('admin.expenses.index').use(readOnly);
        router.post('/expenses', [controllers.admin.CompanyExpenses, 'store']).as('admin.expenses.store').use(adminOnly);
        router.delete('/expenses/:id', [controllers.admin.CompanyExpenses, 'destroy']).as('admin.expenses.destroy').use(adminOnly);

        router.get('/site-settings', [controllers.admin.SiteSettings, 'index']).as('admin.siteSettings.index').use(readOnly);
        router.post('/site-settings/logo', [controllers.admin.SiteSettings, 'updateLogo']).as('admin.siteSettings.updateLogo').use(adminOnly);
        router.delete('/site-settings/logo', [controllers.admin.SiteSettings, 'destroyLogo']).as('admin.siteSettings.destroyLogo').use(adminOnly);
        router.put('/site-settings/is-taxed', [controllers.admin.SiteSettings, 'updateIsTaxed']).as('admin.siteSettings.updateIsTaxed').use(adminOnly);
        router.put('/site-settings/tax-system', [controllers.admin.SiteSettings, 'updateTaxSystem']).as('admin.siteSettings.updateTaxSystem').use(adminOnly);
        router.put('/site-settings/week-one-start', [controllers.admin.SiteSettings, 'updateWeekOneStart']).as('admin.siteSettings.updateWeekOneStart').use(adminOnly);

        router.get('/users', [controllers.admin.Users, 'index']).as('admin.users.index').use(readOnly);
        router.get('/users/create', [controllers.admin.Users, 'create']).as('admin.users.create').use(adminOnly);
        router.post('/users', [controllers.admin.Users, 'store']).as('admin.users.store').use(adminOnly);
        router.get('/users/:id', [controllers.admin.Users, 'show']).as('admin.users.show').use(readOnly);
        router.put('/users/:id', [controllers.admin.Users, 'update']).as('admin.users.update').use(adminOnly);
        router.delete('/users/:id', [controllers.admin.Users, 'destroy']).as('admin.users.destroy').use(adminOnly);

        router.get('/organizations', [controllers.admin.Organizations, 'index']).as('admin.organizations.index').use(readOnly);
        router.get('/organizations/create', [controllers.admin.Organizations, 'create']).as('admin.organizations.create').use(adminOnly);
        router.post('/organizations', [controllers.admin.Organizations, 'store']).as('admin.organizations.store').use(adminOnly);
        router.get('/organizations/:id', [controllers.admin.Organizations, 'show']).as('admin.organizations.show').use(readOnly);
        router.put('/organizations/:id', [controllers.admin.Organizations, 'update']).as('admin.organizations.update').use(adminOnly);
        router.delete('/organizations/:id', [controllers.admin.Organizations, 'destroy']).as('admin.organizations.destroy').use(adminOnly);
        router.post('/organizations/:id/members', [controllers.admin.Organizations, 'storeMember']).as('admin.organizations.members.store').use(adminOnly);
        router.delete('/organizations/:id/members/:memberId', [controllers.admin.Organizations, 'destroyMember']).as('admin.organizations.members.destroy').use(adminOnly);
        router.patch('/organizations/:id/members/:memberId/role', [controllers.admin.Organizations, 'updateMemberRole']).as('admin.organizations.members.updateRole').use(adminOnly);
    })
    .prefix('/admin')
    .use(middleware.auth());
