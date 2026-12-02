/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

const placeholder: any = {}

const routes = {
  'event_stream': {
    methods: ["GET","HEAD"],
    pattern: '/__transmit/events',
    tokens: [{"old":"/__transmit/events","type":0,"val":"__transmit","end":""},{"old":"/__transmit/events","type":0,"val":"events","end":""}],
    types: placeholder as Registry['event_stream']['types'],
  },
  'subscribe': {
    methods: ["POST"],
    pattern: '/__transmit/subscribe',
    tokens: [{"old":"/__transmit/subscribe","type":0,"val":"__transmit","end":""},{"old":"/__transmit/subscribe","type":0,"val":"subscribe","end":""}],
    types: placeholder as Registry['subscribe']['types'],
  },
  'unsubscribe': {
    methods: ["POST"],
    pattern: '/__transmit/unsubscribe',
    tokens: [{"old":"/__transmit/unsubscribe","type":0,"val":"__transmit","end":""},{"old":"/__transmit/unsubscribe","type":0,"val":"unsubscribe","end":""}],
    types: placeholder as Registry['unsubscribe']['types'],
  },
  'home': {
    methods: ["GET","HEAD"],
    pattern: '/',
    tokens: [{"old":"/","type":0,"val":"/","end":""}],
    types: placeholder as Registry['home']['types'],
  },
  'organization.show': {
    methods: ["GET","HEAD"],
    pattern: '/organization',
    tokens: [{"old":"/organization","type":0,"val":"organization","end":""}],
    types: placeholder as Registry['organization.show']['types'],
  },
  'organization.members.store': {
    methods: ["POST"],
    pattern: '/organization/members',
    tokens: [{"old":"/organization/members","type":0,"val":"organization","end":""},{"old":"/organization/members","type":0,"val":"members","end":""}],
    types: placeholder as Registry['organization.members.store']['types'],
  },
  'organization.members.destroy': {
    methods: ["DELETE"],
    pattern: '/organization/members/:id',
    tokens: [{"old":"/organization/members/:id","type":0,"val":"organization","end":""},{"old":"/organization/members/:id","type":0,"val":"members","end":""},{"old":"/organization/members/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['organization.members.destroy']['types'],
  },
  'organization.members.updateRole': {
    methods: ["PATCH"],
    pattern: '/organization/members/:id/role',
    tokens: [{"old":"/organization/members/:id/role","type":0,"val":"organization","end":""},{"old":"/organization/members/:id/role","type":0,"val":"members","end":""},{"old":"/organization/members/:id/role","type":1,"val":"id","end":""},{"old":"/organization/members/:id/role","type":0,"val":"role","end":""}],
    types: placeholder as Registry['organization.members.updateRole']['types'],
  },
  'login': {
    methods: ["GET","HEAD"],
    pattern: '/login',
    tokens: [{"old":"/login","type":0,"val":"login","end":""}],
    types: placeholder as Registry['login']['types'],
  },
  'auth.discord.redirect': {
    methods: ["GET","HEAD"],
    pattern: '/auth/discord/redirect',
    tokens: [{"old":"/auth/discord/redirect","type":0,"val":"auth","end":""},{"old":"/auth/discord/redirect","type":0,"val":"discord","end":""},{"old":"/auth/discord/redirect","type":0,"val":"redirect","end":""}],
    types: placeholder as Registry['auth.discord.redirect']['types'],
  },
  'auth.discord.callback': {
    methods: ["GET","HEAD"],
    pattern: '/auth/discord/callback',
    tokens: [{"old":"/auth/discord/callback","type":0,"val":"auth","end":""},{"old":"/auth/discord/callback","type":0,"val":"discord","end":""},{"old":"/auth/discord/callback","type":0,"val":"callback","end":""}],
    types: placeholder as Registry['auth.discord.callback']['types'],
  },
  'auth.logout': {
    methods: ["DELETE"],
    pattern: '/logout',
    tokens: [{"old":"/logout","type":0,"val":"logout","end":""}],
    types: placeholder as Registry['auth.logout']['types'],
  },
  'admin.dashboard': {
    methods: ["GET","HEAD"],
    pattern: '/admin',
    tokens: [{"old":"/admin","type":0,"val":"admin","end":""}],
    types: placeholder as Registry['admin.dashboard']['types'],
  },
  'admin.dashboard.flatTax.update': {
    methods: ["PUT"],
    pattern: '/admin/flat-tax',
    tokens: [{"old":"/admin/flat-tax","type":0,"val":"admin","end":""},{"old":"/admin/flat-tax","type":0,"val":"flat-tax","end":""}],
    types: placeholder as Registry['admin.dashboard.flatTax.update']['types'],
  },
  'admin.dashboard.taxBrackets.update': {
    methods: ["PUT"],
    pattern: '/admin/tax-brackets',
    tokens: [{"old":"/admin/tax-brackets","type":0,"val":"admin","end":""},{"old":"/admin/tax-brackets","type":0,"val":"tax-brackets","end":""}],
    types: placeholder as Registry['admin.dashboard.taxBrackets.update']['types'],
  },
  'admin.dashboard.taxTiers.update': {
    methods: ["PUT"],
    pattern: '/admin/tax-tiers',
    tokens: [{"old":"/admin/tax-tiers","type":0,"val":"admin","end":""},{"old":"/admin/tax-tiers","type":0,"val":"tax-tiers","end":""}],
    types: placeholder as Registry['admin.dashboard.taxTiers.update']['types'],
  },
  'admin.dashboard.weeklyTaxRecord.store': {
    methods: ["POST"],
    pattern: '/admin/weekly-tax-records',
    tokens: [{"old":"/admin/weekly-tax-records","type":0,"val":"admin","end":""},{"old":"/admin/weekly-tax-records","type":0,"val":"weekly-tax-records","end":""}],
    types: placeholder as Registry['admin.dashboard.weeklyTaxRecord.store']['types'],
  },
  'admin.capital.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/capital',
    tokens: [{"old":"/admin/capital","type":0,"val":"admin","end":""},{"old":"/admin/capital","type":0,"val":"capital","end":""}],
    types: placeholder as Registry['admin.capital.index']['types'],
  },
  'admin.capital.store': {
    methods: ["POST"],
    pattern: '/admin/capital',
    tokens: [{"old":"/admin/capital","type":0,"val":"admin","end":""},{"old":"/admin/capital","type":0,"val":"capital","end":""}],
    types: placeholder as Registry['admin.capital.store']['types'],
  },
  'admin.capital.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/capital/:id',
    tokens: [{"old":"/admin/capital/:id","type":0,"val":"admin","end":""},{"old":"/admin/capital/:id","type":0,"val":"capital","end":""},{"old":"/admin/capital/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.capital.destroy']['types'],
  },
  'admin.loans.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/loans',
    tokens: [{"old":"/admin/loans","type":0,"val":"admin","end":""},{"old":"/admin/loans","type":0,"val":"loans","end":""}],
    types: placeholder as Registry['admin.loans.index']['types'],
  },
  'admin.loans.create': {
    methods: ["GET","HEAD"],
    pattern: '/admin/loans/create',
    tokens: [{"old":"/admin/loans/create","type":0,"val":"admin","end":""},{"old":"/admin/loans/create","type":0,"val":"loans","end":""},{"old":"/admin/loans/create","type":0,"val":"create","end":""}],
    types: placeholder as Registry['admin.loans.create']['types'],
  },
  'admin.loans.store': {
    methods: ["POST"],
    pattern: '/admin/loans',
    tokens: [{"old":"/admin/loans","type":0,"val":"admin","end":""},{"old":"/admin/loans","type":0,"val":"loans","end":""}],
    types: placeholder as Registry['admin.loans.store']['types'],
  },
  'admin.loans.show': {
    methods: ["GET","HEAD"],
    pattern: '/admin/loans/:id',
    tokens: [{"old":"/admin/loans/:id","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.loans.show']['types'],
  },
  'admin.loans.update': {
    methods: ["PUT"],
    pattern: '/admin/loans/:id',
    tokens: [{"old":"/admin/loans/:id","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.loans.update']['types'],
  },
  'admin.loans.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/loans/:id',
    tokens: [{"old":"/admin/loans/:id","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.loans.destroy']['types'],
  },
  'admin.loans.cancel': {
    methods: ["PUT"],
    pattern: '/admin/loans/:id/cancel',
    tokens: [{"old":"/admin/loans/:id/cancel","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id/cancel","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id/cancel","type":1,"val":"id","end":""},{"old":"/admin/loans/:id/cancel","type":0,"val":"cancel","end":""}],
    types: placeholder as Registry['admin.loans.cancel']['types'],
  },
  'admin.loans.payments.store': {
    methods: ["POST"],
    pattern: '/admin/loans/:id/payments',
    tokens: [{"old":"/admin/loans/:id/payments","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id/payments","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id/payments","type":1,"val":"id","end":""},{"old":"/admin/loans/:id/payments","type":0,"val":"payments","end":""}],
    types: placeholder as Registry['admin.loans.payments.store']['types'],
  },
  'admin.loans.payments.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/loans/:id/payments/:paymentId',
    tokens: [{"old":"/admin/loans/:id/payments/:paymentId","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id/payments/:paymentId","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id/payments/:paymentId","type":1,"val":"id","end":""},{"old":"/admin/loans/:id/payments/:paymentId","type":0,"val":"payments","end":""},{"old":"/admin/loans/:id/payments/:paymentId","type":1,"val":"paymentId","end":""}],
    types: placeholder as Registry['admin.loans.payments.destroy']['types'],
  },
  'admin.loans.documents.store': {
    methods: ["POST"],
    pattern: '/admin/loans/:id/documents',
    tokens: [{"old":"/admin/loans/:id/documents","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id/documents","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id/documents","type":1,"val":"id","end":""},{"old":"/admin/loans/:id/documents","type":0,"val":"documents","end":""}],
    types: placeholder as Registry['admin.loans.documents.store']['types'],
  },
  'admin.loans.documents.show': {
    methods: ["GET","HEAD"],
    pattern: '/admin/loans/:id/documents/:documentId',
    tokens: [{"old":"/admin/loans/:id/documents/:documentId","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":1,"val":"id","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":0,"val":"documents","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":1,"val":"documentId","end":""}],
    types: placeholder as Registry['admin.loans.documents.show']['types'],
  },
  'admin.loans.documents.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/loans/:id/documents/:documentId',
    tokens: [{"old":"/admin/loans/:id/documents/:documentId","type":0,"val":"admin","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":0,"val":"loans","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":1,"val":"id","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":0,"val":"documents","end":""},{"old":"/admin/loans/:id/documents/:documentId","type":1,"val":"documentId","end":""}],
    types: placeholder as Registry['admin.loans.documents.destroy']['types'],
  },
  'admin.expenses.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/expenses',
    tokens: [{"old":"/admin/expenses","type":0,"val":"admin","end":""},{"old":"/admin/expenses","type":0,"val":"expenses","end":""}],
    types: placeholder as Registry['admin.expenses.index']['types'],
  },
  'admin.expenses.store': {
    methods: ["POST"],
    pattern: '/admin/expenses',
    tokens: [{"old":"/admin/expenses","type":0,"val":"admin","end":""},{"old":"/admin/expenses","type":0,"val":"expenses","end":""}],
    types: placeholder as Registry['admin.expenses.store']['types'],
  },
  'admin.expenses.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/expenses/:id',
    tokens: [{"old":"/admin/expenses/:id","type":0,"val":"admin","end":""},{"old":"/admin/expenses/:id","type":0,"val":"expenses","end":""},{"old":"/admin/expenses/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.expenses.destroy']['types'],
  },
  'admin.siteSettings.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/site-settings',
    tokens: [{"old":"/admin/site-settings","type":0,"val":"admin","end":""},{"old":"/admin/site-settings","type":0,"val":"site-settings","end":""}],
    types: placeholder as Registry['admin.siteSettings.index']['types'],
  },
  'admin.siteSettings.updateLogo': {
    methods: ["POST"],
    pattern: '/admin/site-settings/logo',
    tokens: [{"old":"/admin/site-settings/logo","type":0,"val":"admin","end":""},{"old":"/admin/site-settings/logo","type":0,"val":"site-settings","end":""},{"old":"/admin/site-settings/logo","type":0,"val":"logo","end":""}],
    types: placeholder as Registry['admin.siteSettings.updateLogo']['types'],
  },
  'admin.siteSettings.destroyLogo': {
    methods: ["DELETE"],
    pattern: '/admin/site-settings/logo',
    tokens: [{"old":"/admin/site-settings/logo","type":0,"val":"admin","end":""},{"old":"/admin/site-settings/logo","type":0,"val":"site-settings","end":""},{"old":"/admin/site-settings/logo","type":0,"val":"logo","end":""}],
    types: placeholder as Registry['admin.siteSettings.destroyLogo']['types'],
  },
  'admin.siteSettings.updateIsTaxed': {
    methods: ["PUT"],
    pattern: '/admin/site-settings/is-taxed',
    tokens: [{"old":"/admin/site-settings/is-taxed","type":0,"val":"admin","end":""},{"old":"/admin/site-settings/is-taxed","type":0,"val":"site-settings","end":""},{"old":"/admin/site-settings/is-taxed","type":0,"val":"is-taxed","end":""}],
    types: placeholder as Registry['admin.siteSettings.updateIsTaxed']['types'],
  },
  'admin.siteSettings.updateTaxSystem': {
    methods: ["PUT"],
    pattern: '/admin/site-settings/tax-system',
    tokens: [{"old":"/admin/site-settings/tax-system","type":0,"val":"admin","end":""},{"old":"/admin/site-settings/tax-system","type":0,"val":"site-settings","end":""},{"old":"/admin/site-settings/tax-system","type":0,"val":"tax-system","end":""}],
    types: placeholder as Registry['admin.siteSettings.updateTaxSystem']['types'],
  },
  'admin.siteSettings.updateWeekOneStart': {
    methods: ["PUT"],
    pattern: '/admin/site-settings/week-one-start',
    tokens: [{"old":"/admin/site-settings/week-one-start","type":0,"val":"admin","end":""},{"old":"/admin/site-settings/week-one-start","type":0,"val":"site-settings","end":""},{"old":"/admin/site-settings/week-one-start","type":0,"val":"week-one-start","end":""}],
    types: placeholder as Registry['admin.siteSettings.updateWeekOneStart']['types'],
  },
  'admin.users.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/users',
    tokens: [{"old":"/admin/users","type":0,"val":"admin","end":""},{"old":"/admin/users","type":0,"val":"users","end":""}],
    types: placeholder as Registry['admin.users.index']['types'],
  },
  'admin.users.create': {
    methods: ["GET","HEAD"],
    pattern: '/admin/users/create',
    tokens: [{"old":"/admin/users/create","type":0,"val":"admin","end":""},{"old":"/admin/users/create","type":0,"val":"users","end":""},{"old":"/admin/users/create","type":0,"val":"create","end":""}],
    types: placeholder as Registry['admin.users.create']['types'],
  },
  'admin.users.store': {
    methods: ["POST"],
    pattern: '/admin/users',
    tokens: [{"old":"/admin/users","type":0,"val":"admin","end":""},{"old":"/admin/users","type":0,"val":"users","end":""}],
    types: placeholder as Registry['admin.users.store']['types'],
  },
  'admin.users.show': {
    methods: ["GET","HEAD"],
    pattern: '/admin/users/:id',
    tokens: [{"old":"/admin/users/:id","type":0,"val":"admin","end":""},{"old":"/admin/users/:id","type":0,"val":"users","end":""},{"old":"/admin/users/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.users.show']['types'],
  },
  'admin.users.update': {
    methods: ["PUT"],
    pattern: '/admin/users/:id',
    tokens: [{"old":"/admin/users/:id","type":0,"val":"admin","end":""},{"old":"/admin/users/:id","type":0,"val":"users","end":""},{"old":"/admin/users/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.users.update']['types'],
  },
  'admin.users.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/users/:id',
    tokens: [{"old":"/admin/users/:id","type":0,"val":"admin","end":""},{"old":"/admin/users/:id","type":0,"val":"users","end":""},{"old":"/admin/users/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.users.destroy']['types'],
  },
  'admin.organizations.index': {
    methods: ["GET","HEAD"],
    pattern: '/admin/organizations',
    tokens: [{"old":"/admin/organizations","type":0,"val":"admin","end":""},{"old":"/admin/organizations","type":0,"val":"organizations","end":""}],
    types: placeholder as Registry['admin.organizations.index']['types'],
  },
  'admin.organizations.create': {
    methods: ["GET","HEAD"],
    pattern: '/admin/organizations/create',
    tokens: [{"old":"/admin/organizations/create","type":0,"val":"admin","end":""},{"old":"/admin/organizations/create","type":0,"val":"organizations","end":""},{"old":"/admin/organizations/create","type":0,"val":"create","end":""}],
    types: placeholder as Registry['admin.organizations.create']['types'],
  },
  'admin.organizations.store': {
    methods: ["POST"],
    pattern: '/admin/organizations',
    tokens: [{"old":"/admin/organizations","type":0,"val":"admin","end":""},{"old":"/admin/organizations","type":0,"val":"organizations","end":""}],
    types: placeholder as Registry['admin.organizations.store']['types'],
  },
  'admin.organizations.show': {
    methods: ["GET","HEAD"],
    pattern: '/admin/organizations/:id',
    tokens: [{"old":"/admin/organizations/:id","type":0,"val":"admin","end":""},{"old":"/admin/organizations/:id","type":0,"val":"organizations","end":""},{"old":"/admin/organizations/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.organizations.show']['types'],
  },
  'admin.organizations.update': {
    methods: ["PUT"],
    pattern: '/admin/organizations/:id',
    tokens: [{"old":"/admin/organizations/:id","type":0,"val":"admin","end":""},{"old":"/admin/organizations/:id","type":0,"val":"organizations","end":""},{"old":"/admin/organizations/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.organizations.update']['types'],
  },
  'admin.organizations.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/organizations/:id',
    tokens: [{"old":"/admin/organizations/:id","type":0,"val":"admin","end":""},{"old":"/admin/organizations/:id","type":0,"val":"organizations","end":""},{"old":"/admin/organizations/:id","type":1,"val":"id","end":""}],
    types: placeholder as Registry['admin.organizations.destroy']['types'],
  },
  'admin.organizations.members.store': {
    methods: ["POST"],
    pattern: '/admin/organizations/:id/members',
    tokens: [{"old":"/admin/organizations/:id/members","type":0,"val":"admin","end":""},{"old":"/admin/organizations/:id/members","type":0,"val":"organizations","end":""},{"old":"/admin/organizations/:id/members","type":1,"val":"id","end":""},{"old":"/admin/organizations/:id/members","type":0,"val":"members","end":""}],
    types: placeholder as Registry['admin.organizations.members.store']['types'],
  },
  'admin.organizations.members.destroy': {
    methods: ["DELETE"],
    pattern: '/admin/organizations/:id/members/:memberId',
    tokens: [{"old":"/admin/organizations/:id/members/:memberId","type":0,"val":"admin","end":""},{"old":"/admin/organizations/:id/members/:memberId","type":0,"val":"organizations","end":""},{"old":"/admin/organizations/:id/members/:memberId","type":1,"val":"id","end":""},{"old":"/admin/organizations/:id/members/:memberId","type":0,"val":"members","end":""},{"old":"/admin/organizations/:id/members/:memberId","type":1,"val":"memberId","end":""}],
    types: placeholder as Registry['admin.organizations.members.destroy']['types'],
  },
  'admin.organizations.members.updateRole': {
    methods: ["PATCH"],
    pattern: '/admin/organizations/:id/members/:memberId/role',
    tokens: [{"old":"/admin/organizations/:id/members/:memberId/role","type":0,"val":"admin","end":""},{"old":"/admin/organizations/:id/members/:memberId/role","type":0,"val":"organizations","end":""},{"old":"/admin/organizations/:id/members/:memberId/role","type":1,"val":"id","end":""},{"old":"/admin/organizations/:id/members/:memberId/role","type":0,"val":"members","end":""},{"old":"/admin/organizations/:id/members/:memberId/role","type":1,"val":"memberId","end":""},{"old":"/admin/organizations/:id/members/:memberId/role","type":0,"val":"role","end":""}],
    types: placeholder as Registry['admin.organizations.members.updateRole']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
