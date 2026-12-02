/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  eventStream: typeof routes['event_stream']
  subscribe: typeof routes['subscribe']
  unsubscribe: typeof routes['unsubscribe']
  home: typeof routes['home']
  organization: {
    show: typeof routes['organization.show']
    members: {
      store: typeof routes['organization.members.store']
      destroy: typeof routes['organization.members.destroy']
      updateRole: typeof routes['organization.members.updateRole']
    }
  }
  login: typeof routes['login']
  auth: {
    discord: {
      redirect: typeof routes['auth.discord.redirect']
      callback: typeof routes['auth.discord.callback']
    }
    logout: typeof routes['auth.logout']
  }
  admin: {
    dashboard: typeof routes['admin.dashboard'] & {
      flatTax: {
        update: typeof routes['admin.dashboard.flatTax.update']
      }
      taxBrackets: {
        update: typeof routes['admin.dashboard.taxBrackets.update']
      }
      taxTiers: {
        update: typeof routes['admin.dashboard.taxTiers.update']
      }
      weeklyTaxRecord: {
        store: typeof routes['admin.dashboard.weeklyTaxRecord.store']
      }
    }
    capital: {
      index: typeof routes['admin.capital.index']
      store: typeof routes['admin.capital.store']
      destroy: typeof routes['admin.capital.destroy']
    }
    loans: {
      index: typeof routes['admin.loans.index']
      create: typeof routes['admin.loans.create']
      store: typeof routes['admin.loans.store']
      show: typeof routes['admin.loans.show']
      update: typeof routes['admin.loans.update']
      destroy: typeof routes['admin.loans.destroy']
      cancel: typeof routes['admin.loans.cancel']
      payments: {
        store: typeof routes['admin.loans.payments.store']
        destroy: typeof routes['admin.loans.payments.destroy']
      }
      documents: {
        store: typeof routes['admin.loans.documents.store']
        show: typeof routes['admin.loans.documents.show']
        destroy: typeof routes['admin.loans.documents.destroy']
      }
    }
    expenses: {
      index: typeof routes['admin.expenses.index']
      store: typeof routes['admin.expenses.store']
      destroy: typeof routes['admin.expenses.destroy']
    }
    siteSettings: {
      index: typeof routes['admin.siteSettings.index']
      updateLogo: typeof routes['admin.siteSettings.updateLogo']
      destroyLogo: typeof routes['admin.siteSettings.destroyLogo']
      updateIsTaxed: typeof routes['admin.siteSettings.updateIsTaxed']
      updateTaxSystem: typeof routes['admin.siteSettings.updateTaxSystem']
      updateWeekOneStart: typeof routes['admin.siteSettings.updateWeekOneStart']
    }
    users: {
      index: typeof routes['admin.users.index']
      create: typeof routes['admin.users.create']
      store: typeof routes['admin.users.store']
      show: typeof routes['admin.users.show']
      update: typeof routes['admin.users.update']
      destroy: typeof routes['admin.users.destroy']
    }
    organizations: {
      index: typeof routes['admin.organizations.index']
      create: typeof routes['admin.organizations.create']
      store: typeof routes['admin.organizations.store']
      show: typeof routes['admin.organizations.show']
      update: typeof routes['admin.organizations.update']
      destroy: typeof routes['admin.organizations.destroy']
      members: {
        store: typeof routes['admin.organizations.members.store']
        destroy: typeof routes['admin.organizations.members.destroy']
        updateRole: typeof routes['admin.organizations.members.updateRole']
      }
    }
  }
}
