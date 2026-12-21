import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('@/pages/HomePage.vue') },
  { path: '/pipeline', name: 'pipeline', component: () => import('@/pages/PipelinePage.vue') },
  { path: '/runs', name: 'runs', component: () => import('@/pages/RunsPage.vue') },
  { path: '/runs/:id', name: 'run', component: () => import('@/pages/RunPage.vue'), props: true },
  { path: '/packages', name: 'packages', component: () => import('@/pages/PackagesPage.vue') },
  { path: '/security', name: 'security', component: () => import('@/pages/SecurityPage.vue') },
  {
    path: '/in-your-team',
    name: 'team',
    component: () => import('@/pages/InYourTeamPage.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/NotFoundPage.vue'),
  },
]

// Hash history: GitHub Pages has no fallback for deep links.
export function createAppRouter() {
  return createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior: () => ({ top: 0 }),
  })
}
