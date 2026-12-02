import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'event_stream': { paramsTuple?: []; params?: {} }
    'subscribe': { paramsTuple?: []; params?: {} }
    'unsubscribe': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'organization.show': { paramsTuple?: []; params?: {} }
    'organization.members.store': { paramsTuple?: []; params?: {} }
    'organization.members.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'organization.members.updateRole': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'login': { paramsTuple?: []; params?: {} }
    'auth.discord.redirect': { paramsTuple?: []; params?: {} }
    'auth.discord.callback': { paramsTuple?: []; params?: {} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.dashboard.flatTax.update': { paramsTuple?: []; params?: {} }
    'admin.dashboard.taxBrackets.update': { paramsTuple?: []; params?: {} }
    'admin.dashboard.taxTiers.update': { paramsTuple?: []; params?: {} }
    'admin.dashboard.weeklyTaxRecord.store': { paramsTuple?: []; params?: {} }
    'admin.capital.index': { paramsTuple?: []; params?: {} }
    'admin.capital.store': { paramsTuple?: []; params?: {} }
    'admin.capital.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.index': { paramsTuple?: []; params?: {} }
    'admin.loans.create': { paramsTuple?: []; params?: {} }
    'admin.loans.store': { paramsTuple?: []; params?: {} }
    'admin.loans.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.cancel': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.payments.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.payments.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'paymentId': ParamValue} }
    'admin.loans.documents.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.documents.show': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'documentId': ParamValue} }
    'admin.loans.documents.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'documentId': ParamValue} }
    'admin.expenses.index': { paramsTuple?: []; params?: {} }
    'admin.expenses.store': { paramsTuple?: []; params?: {} }
    'admin.expenses.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.siteSettings.index': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.updateLogo': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.destroyLogo': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.updateIsTaxed': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.updateTaxSystem': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.updateWeekOneStart': { paramsTuple?: []; params?: {} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.create': { paramsTuple?: []; params?: {} }
    'admin.users.store': { paramsTuple?: []; params?: {} }
    'admin.users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.users.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.index': { paramsTuple?: []; params?: {} }
    'admin.organizations.create': { paramsTuple?: []; params?: {} }
    'admin.organizations.store': { paramsTuple?: []; params?: {} }
    'admin.organizations.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.members.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.members.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'memberId': ParamValue} }
    'admin.organizations.members.updateRole': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'memberId': ParamValue} }
  }
  GET: {
    'event_stream': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'organization.show': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'auth.discord.redirect': { paramsTuple?: []; params?: {} }
    'auth.discord.callback': { paramsTuple?: []; params?: {} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.capital.index': { paramsTuple?: []; params?: {} }
    'admin.loans.index': { paramsTuple?: []; params?: {} }
    'admin.loans.create': { paramsTuple?: []; params?: {} }
    'admin.loans.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.documents.show': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'documentId': ParamValue} }
    'admin.expenses.index': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.index': { paramsTuple?: []; params?: {} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.create': { paramsTuple?: []; params?: {} }
    'admin.users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.index': { paramsTuple?: []; params?: {} }
    'admin.organizations.create': { paramsTuple?: []; params?: {} }
    'admin.organizations.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'event_stream': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'organization.show': { paramsTuple?: []; params?: {} }
    'login': { paramsTuple?: []; params?: {} }
    'auth.discord.redirect': { paramsTuple?: []; params?: {} }
    'auth.discord.callback': { paramsTuple?: []; params?: {} }
    'admin.dashboard': { paramsTuple?: []; params?: {} }
    'admin.capital.index': { paramsTuple?: []; params?: {} }
    'admin.loans.index': { paramsTuple?: []; params?: {} }
    'admin.loans.create': { paramsTuple?: []; params?: {} }
    'admin.loans.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.documents.show': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'documentId': ParamValue} }
    'admin.expenses.index': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.index': { paramsTuple?: []; params?: {} }
    'admin.users.index': { paramsTuple?: []; params?: {} }
    'admin.users.create': { paramsTuple?: []; params?: {} }
    'admin.users.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.index': { paramsTuple?: []; params?: {} }
    'admin.organizations.create': { paramsTuple?: []; params?: {} }
    'admin.organizations.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'subscribe': { paramsTuple?: []; params?: {} }
    'unsubscribe': { paramsTuple?: []; params?: {} }
    'organization.members.store': { paramsTuple?: []; params?: {} }
    'admin.dashboard.weeklyTaxRecord.store': { paramsTuple?: []; params?: {} }
    'admin.capital.store': { paramsTuple?: []; params?: {} }
    'admin.loans.store': { paramsTuple?: []; params?: {} }
    'admin.loans.payments.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.documents.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.expenses.store': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.updateLogo': { paramsTuple?: []; params?: {} }
    'admin.users.store': { paramsTuple?: []; params?: {} }
    'admin.organizations.store': { paramsTuple?: []; params?: {} }
    'admin.organizations.members.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'organization.members.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'auth.logout': { paramsTuple?: []; params?: {} }
    'admin.capital.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.payments.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'paymentId': ParamValue} }
    'admin.loans.documents.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'documentId': ParamValue} }
    'admin.expenses.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.siteSettings.destroyLogo': { paramsTuple?: []; params?: {} }
    'admin.users.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.members.destroy': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'memberId': ParamValue} }
  }
  PATCH: {
    'organization.members.updateRole': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.members.updateRole': { paramsTuple: [ParamValue,ParamValue]; params: {'id': ParamValue,'memberId': ParamValue} }
  }
  PUT: {
    'admin.dashboard.flatTax.update': { paramsTuple?: []; params?: {} }
    'admin.dashboard.taxBrackets.update': { paramsTuple?: []; params?: {} }
    'admin.dashboard.taxTiers.update': { paramsTuple?: []; params?: {} }
    'admin.loans.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.loans.cancel': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.siteSettings.updateIsTaxed': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.updateTaxSystem': { paramsTuple?: []; params?: {} }
    'admin.siteSettings.updateWeekOneStart': { paramsTuple?: []; params?: {} }
    'admin.users.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.organizations.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}