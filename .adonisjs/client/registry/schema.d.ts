/* eslint-disable prettier/prettier */
/// <reference path="../manifest.d.ts" />

import type { ExtractBody, ExtractErrorResponse, ExtractQuery, ExtractQueryForGet, ExtractResponse } from '@tuyau/core/types'
import type { InferInput, SimpleError } from '@vinejs/vine/types'

export type ParamValue = string | number | bigint | boolean

export interface Registry {
  'event_stream': {
    methods: ["GET","HEAD"]
    pattern: '/__transmit/events'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
    }
  }
  'subscribe': {
    methods: ["POST"]
    pattern: '/__transmit/subscribe'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
    }
  }
  'unsubscribe': {
    methods: ["POST"]
    pattern: '/__transmit/unsubscribe'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
    }
  }
  'home': {
    methods: ["GET","HEAD"]
    pattern: '/'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/home_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/home_controller').default['index']>>>
    }
  }
  'organization.show': {
    methods: ["GET","HEAD"]
    pattern: '/organization'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['show']>>>
    }
  }
  'organization.members.store': {
    methods: ["POST"]
    pattern: '/organization/members'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/organization').storeOrganizationMemberValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/organization').storeOrganizationMemberValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['storeMember']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['storeMember']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'organization.members.destroy': {
    methods: ["DELETE"]
    pattern: '/organization/members/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['destroyMember']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['destroyMember']>>>
    }
  }
  'organization.members.updateRole': {
    methods: ["PATCH"]
    pattern: '/organization/members/:id/role'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/organization').updateOrganizationMemberRoleValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/organization').updateOrganizationMemberRoleValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['updateMemberRole']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/organization_controller').default['updateMemberRole']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'login': {
    methods: ["GET","HEAD"]
    pattern: '/login'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: unknown
      errorResponse: unknown
    }
  }
  'auth.discord.redirect': {
    methods: ["GET","HEAD"]
    pattern: '/auth/discord/redirect'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['discordRedirect']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['discordRedirect']>>>
    }
  }
  'auth.discord.callback': {
    methods: ["GET","HEAD"]
    pattern: '/auth/discord/callback'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['discordCallback']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['discordCallback']>>>
    }
  }
  'auth.logout': {
    methods: ["DELETE"]
    pattern: '/logout'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/auth_controller').default['logout']>>>
    }
  }
  'admin.dashboard': {
    methods: ["GET","HEAD"]
    pattern: '/admin'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['index']>>>
    }
  }
  'admin.dashboard.flatTax.update': {
    methods: ["PUT"]
    pattern: '/admin/flat-tax'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/flat_tax').updateFlatTaxValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/flat_tax').updateFlatTaxValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['updateFlatTax']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['updateFlatTax']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.dashboard.taxBrackets.update': {
    methods: ["PUT"]
    pattern: '/admin/tax-brackets'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/tax_brackets').updateTaxBracketsValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/tax_brackets').updateTaxBracketsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['updateTaxBrackets']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['updateTaxBrackets']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.dashboard.taxTiers.update': {
    methods: ["PUT"]
    pattern: '/admin/tax-tiers'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/tax_tiers').updateTaxTiersValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/tax_tiers').updateTaxTiersValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['updateTaxTiers']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['updateTaxTiers']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.dashboard.weeklyTaxRecord.store': {
    methods: ["POST"]
    pattern: '/admin/weekly-tax-records'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/weekly_tax_records').storeWeeklyTaxRecordValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/weekly_tax_records').storeWeeklyTaxRecordValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['storeWeeklyTaxRecord']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/dashboard_controller').default['storeWeeklyTaxRecord']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.capital.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/capital'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/capital_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/capital_controller').default['index']>>>
    }
  }
  'admin.capital.store': {
    methods: ["POST"]
    pattern: '/admin/capital'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/capital_movements').storeCapitalMovementValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/capital_movements').storeCapitalMovementValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/capital_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/capital_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.capital.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/capital/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/capital_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/capital_controller').default['destroy']>>>
    }
  }
  'admin.loans.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/loans'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/admin/loans').indexLoanValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.loans.create': {
    methods: ["GET","HEAD"]
    pattern: '/admin/loans/create'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['create']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['create']>>>
    }
  }
  'admin.loans.store': {
    methods: ["POST"]
    pattern: '/admin/loans'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/loans').storeLoanValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/loans').storeLoanValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.loans.show': {
    methods: ["GET","HEAD"]
    pattern: '/admin/loans/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['show']>>>
    }
  }
  'admin.loans.update': {
    methods: ["PUT"]
    pattern: '/admin/loans/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/loans').updateLoanValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/loans').updateLoanValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.loans.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/loans/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['destroy']>>>
    }
  }
  'admin.loans.cancel': {
    methods: ["PUT"]
    pattern: '/admin/loans/:id/cancel'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/loans').cancelLoanValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/loans').cancelLoanValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['cancel']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['cancel']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.loans.payments.store': {
    methods: ["POST"]
    pattern: '/admin/loans/:id/payments'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/loans').storeLoanPaymentValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/loans').storeLoanPaymentValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['storePayment']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['storePayment']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.loans.payments.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/loans/:id/payments/:paymentId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; paymentId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['destroyPayment']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['destroyPayment']>>>
    }
  }
  'admin.loans.documents.store': {
    methods: ["POST"]
    pattern: '/admin/loans/:id/documents'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/loans').storeLoanDocumentsValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/loans').storeLoanDocumentsValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['storeDocuments']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['storeDocuments']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.loans.documents.show': {
    methods: ["GET","HEAD"]
    pattern: '/admin/loans/:id/documents/:documentId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; documentId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['showDocument']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['showDocument']>>>
    }
  }
  'admin.loans.documents.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/loans/:id/documents/:documentId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; documentId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['destroyDocument']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/loans_controller').default['destroyDocument']>>>
    }
  }
  'admin.expenses.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/expenses'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/admin/company_expenses').indexCompanyExpenseValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/company_expenses_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/company_expenses_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.expenses.store': {
    methods: ["POST"]
    pattern: '/admin/expenses'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/company_expenses').storeCompanyExpenseValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/company_expenses').storeCompanyExpenseValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/company_expenses_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/company_expenses_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.expenses.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/expenses/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/company_expenses_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/company_expenses_controller').default['destroy']>>>
    }
  }
  'admin.siteSettings.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/site-settings'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['index']>>>
    }
  }
  'admin.siteSettings.updateLogo': {
    methods: ["POST"]
    pattern: '/admin/site-settings/logo'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/site_settings').updateLogoValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/site_settings').updateLogoValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateLogo']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateLogo']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.siteSettings.destroyLogo': {
    methods: ["DELETE"]
    pattern: '/admin/site-settings/logo'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['destroyLogo']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['destroyLogo']>>>
    }
  }
  'admin.siteSettings.updateIsTaxed': {
    methods: ["PUT"]
    pattern: '/admin/site-settings/is-taxed'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/site_settings').updateIsTaxedValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/site_settings').updateIsTaxedValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateIsTaxed']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateIsTaxed']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.siteSettings.updateTaxSystem': {
    methods: ["PUT"]
    pattern: '/admin/site-settings/tax-system'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/site_settings').updateTaxSystemValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/site_settings').updateTaxSystemValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateTaxSystem']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateTaxSystem']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.siteSettings.updateWeekOneStart': {
    methods: ["PUT"]
    pattern: '/admin/site-settings/week-one-start'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/site_settings').updateWeekOneStartValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/site_settings').updateWeekOneStartValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateWeekOneStart']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/site_settings_controller').default['updateWeekOneStart']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.users.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/users'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/admin/users').indexUserValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.users.create': {
    methods: ["GET","HEAD"]
    pattern: '/admin/users/create'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['create']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['create']>>>
    }
  }
  'admin.users.store': {
    methods: ["POST"]
    pattern: '/admin/users'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/users').createUserValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/users').createUserValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.users.show': {
    methods: ["GET","HEAD"]
    pattern: '/admin/users/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['show']>>>
    }
  }
  'admin.users.update': {
    methods: ["PUT"]
    pattern: '/admin/users/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/users').updateUserValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/users').updateUserValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.users.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/users/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/users_controller').default['destroy']>>>
    }
  }
  'admin.organizations.index': {
    methods: ["GET","HEAD"]
    pattern: '/admin/organizations'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: ExtractQueryForGet<InferInput<(typeof import('#validators/admin/organizations').indexOrganizationValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['index']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['index']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.organizations.create': {
    methods: ["GET","HEAD"]
    pattern: '/admin/organizations/create'
    types: {
      body: {}
      paramsTuple: []
      params: {}
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['create']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['create']>>>
    }
  }
  'admin.organizations.store': {
    methods: ["POST"]
    pattern: '/admin/organizations'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/organizations').createOrganizationValidator)>>
      paramsTuple: []
      params: {}
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/organizations').createOrganizationValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['store']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['store']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.organizations.show': {
    methods: ["GET","HEAD"]
    pattern: '/admin/organizations/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['show']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['show']>>>
    }
  }
  'admin.organizations.update': {
    methods: ["PUT"]
    pattern: '/admin/organizations/:id'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/organizations').updateOrganizationValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/organizations').updateOrganizationValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['update']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['update']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.organizations.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/organizations/:id'
    types: {
      body: {}
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['destroy']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['destroy']>>>
    }
  }
  'admin.organizations.members.store': {
    methods: ["POST"]
    pattern: '/admin/organizations/:id/members'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/organizations').storeOrganizationMemberValidator)>>
      paramsTuple: [ParamValue]
      params: { id: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/organizations').storeOrganizationMemberValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['storeMember']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['storeMember']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
  'admin.organizations.members.destroy': {
    methods: ["DELETE"]
    pattern: '/admin/organizations/:id/members/:memberId'
    types: {
      body: {}
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; memberId: ParamValue }
      query: {}
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['destroyMember']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['destroyMember']>>>
    }
  }
  'admin.organizations.members.updateRole': {
    methods: ["PATCH"]
    pattern: '/admin/organizations/:id/members/:memberId/role'
    types: {
      body: ExtractBody<InferInput<(typeof import('#validators/admin/organizations').updateOrganizationMemberRoleValidator)>>
      paramsTuple: [ParamValue, ParamValue]
      params: { id: ParamValue; memberId: ParamValue }
      query: ExtractQuery<InferInput<(typeof import('#validators/admin/organizations').updateOrganizationMemberRoleValidator)>>
      response: ExtractResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['updateMemberRole']>>>
      errorResponse: ExtractErrorResponse<Awaited<ReturnType<import('#controllers/admin/organizations_controller').default['updateMemberRole']>>> | { status: 422; response: { errors: SimpleError[] } }
    }
  }
}
