import { createRouter, createWebHistory } from 'vue-router'

import AppLayout from '@/layouts/AppLayout.vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const routes = [
  {
    path: '/',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/pages/DashboardPage.vue'),
        meta: { title: 'Dashboard', permission: 'dashboard.view' },
      },
      {
        path: 'pos',
        name: 'pos',
        component: () => import('@/pages/PosPage.vue'),
        meta: { title: 'POS Terminal', permission: 'sale.create' },
      },
      {
        path: 'sales',
        name: 'sales',
        component: () => import('@/pages/SalesPage.vue'),
        meta: { title: 'Sales', permission: 'sale.read' },
      },
      {
        path: 'suppliers',
        name: 'suppliers',
        component: () => import('@/pages/SuppliersPage.vue'),
        meta: { title: 'Suppliers', permission: 'supplier.read' },
      },
      {
        path: 'purchase-orders',
        name: 'purchase-orders',
        component: () => import('@/pages/PurchaseOrdersPage.vue'),
        meta: { title: 'Purchase Orders', permission: 'purchase.read' },
      },
      {
        path: 'reports',
        name: 'reports',
        component: () => import('@/pages/ReportsPage.vue'),
        meta: { title: 'Reports', permission: 'report.view' },
      },
      {
        path: 'users',
        name: 'users',
        component: () => import('@/pages/UsersPage.vue'),
        meta: { title: 'Users', permission: 'user.read' },
      },
      {
        path: 'roles',
        name: 'roles',
        component: () => import('@/pages/RolesPage.vue'),
        meta: { title: 'Roles', permission: 'role.read' },
      },
      {
        path: 'branches',
        name: 'branches',
        component: () => import('@/pages/BranchesPage.vue'),
        meta: { title: 'Branches', permission: 'branch.read' },
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('@/pages/CategoriesPage.vue'),
        meta: { title: 'Categories', permission: 'category.read' },
      },
      {
        path: 'inventory',
        name: 'inventory',
        component: () => import('@/pages/InventoryPage.vue'),
        meta: { title: 'Inventory', permission: 'inventory.read' },
      },
      {
        path: 'products',
        name: 'products',
        component: () => import('@/pages/ProductsPage.vue'),
        meta: { title: 'Products', permission: 'product.read' },
      },
      {
        path: 'organization',
        name: 'organization',
        component: () => import('@/pages/OrganizationPage.vue'),
        meta: { title: 'Organization', permission: 'settings.manage' },
      },
    ],
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: { title: 'Sign in' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
    meta: { title: 'Not found' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  useUiStore().startNavigation()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'dashboard' }
  }

  if (auth.isAuthenticated && !auth.user) {
    try {
      await auth.fetchMe()
    } catch {
      auth.logout()
      return { name: 'login' }
    }
  }

  if (to.meta.permission && !auth.hasPermission(to.meta.permission)) {
    return { name: 'dashboard' }
  }
})

router.afterEach((to) => {
  useUiStore().endNavigation()
  document.title = to.meta.title ? `${to.meta.title} — POS` : 'POS'
})

router.onError(() => {
  useUiStore().endNavigation()
})

export default router
