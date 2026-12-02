import type { Component } from 'vue';
import type { useI18n } from 'vue-i18n';
import type { urlFor } from '~/client';
import { BarChart2, HandCoins, Landmark, Home, Users, Building2, Receipt, Settings } from '@lucide/vue';

type RouteName = Parameters<typeof urlFor>[0];

export type MenuItem = {
    title: string;
    route: RouteName;
    icon: Component;
    exact?: boolean;
};

export const getItems = (t: ReturnType<typeof useI18n>['t']): MenuItem[] => [
    { title: t('admin.layout.menu.dashboard'), route: 'admin.dashboard', icon: BarChart2, exact: true },
    { title: t('admin.layout.menu.loans'), route: 'admin.loans.index', icon: HandCoins },
    { title: t('admin.layout.menu.capital'), route: 'admin.capital.index', icon: Landmark },
    { title: t('admin.layout.menu.users'), route: 'admin.users.index', icon: Users },
    { title: t('admin.layout.menu.organizations'), route: 'admin.organizations.index', icon: Building2 },
    { title: t('admin.layout.menu.expenses'), route: 'admin.expenses.index', icon: Receipt },
];

export const getFooterItems = (t: ReturnType<typeof useI18n>['t']): MenuItem[] => [
    { title: t('admin.layout.menu.siteSettings'), route: 'admin.siteSettings.index', icon: Settings },
    { title: t('admin.layout.menu.home'), route: 'home', icon: Home },
];
