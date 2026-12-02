import '@adonisjs/inertia/types'

import type { VNodeProps, AllowedComponentProps, ComponentInstance } from 'vue'

type ExtractProps<T> = Omit<
  ComponentInstance<T>['$props'],
  keyof VNodeProps | keyof AllowedComponentProps
>

declare module '@adonisjs/inertia/types' {
  export interface InertiaPages {
    'admin/capital/index': ExtractProps<(typeof import('../../inertia/pages/admin/capital/index.vue'))['default']>
    'admin/dashboard': ExtractProps<(typeof import('../../inertia/pages/admin/dashboard.vue'))['default']>
    'admin/expenses/index': ExtractProps<(typeof import('../../inertia/pages/admin/expenses/index.vue'))['default']>
    'admin/loans/create': ExtractProps<(typeof import('../../inertia/pages/admin/loans/create.vue'))['default']>
    'admin/loans/index': ExtractProps<(typeof import('../../inertia/pages/admin/loans/index.vue'))['default']>
    'admin/loans/show': ExtractProps<(typeof import('../../inertia/pages/admin/loans/show.vue'))['default']>
    'admin/organizations/create': ExtractProps<(typeof import('../../inertia/pages/admin/organizations/create.vue'))['default']>
    'admin/organizations/index': ExtractProps<(typeof import('../../inertia/pages/admin/organizations/index.vue'))['default']>
    'admin/organizations/show': ExtractProps<(typeof import('../../inertia/pages/admin/organizations/show.vue'))['default']>
    'admin/site-settings/index': ExtractProps<(typeof import('../../inertia/pages/admin/site-settings/index.vue'))['default']>
    'admin/users/create': ExtractProps<(typeof import('../../inertia/pages/admin/users/create.vue'))['default']>
    'admin/users/index': ExtractProps<(typeof import('../../inertia/pages/admin/users/index.vue'))['default']>
    'admin/users/show': ExtractProps<(typeof import('../../inertia/pages/admin/users/show.vue'))['default']>
    'auth/login': ExtractProps<(typeof import('../../inertia/pages/auth/login.vue'))['default']>
    'errors/not_found': ExtractProps<(typeof import('../../inertia/pages/errors/not_found.vue'))['default']>
    'errors/server_error': ExtractProps<(typeof import('../../inertia/pages/errors/server_error.vue'))['default']>
    'home': ExtractProps<(typeof import('../../inertia/pages/home.vue'))['default']>
    'organization/show': ExtractProps<(typeof import('../../inertia/pages/organization/show.vue'))['default']>
  }
}
