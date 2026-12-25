import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

const landing = () => import('@/pages/HomePage.vue')

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: landing, meta: { section: 'hero' } },
  { path: '/runs', name: 'runs', component: () => import('@/pages/RunsPage.vue') },
  { path: '/roadmap', name: 'roadmap', component: () => import('@/pages/RoadmapPage.vue') },
  { path: '/install', name: 'install', component: () => import('@/pages/InstallPage.vue') },
  { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
]

// Hash history: GitHub Pages has no fallback for deep links.
export function createAppRouter() {
  const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior(to, from, saved) {
      const id = to.hash.slice(1)
      const target = id === 'isolation' ? 's-pipeline' : id
      if (to.name !== 'home' || !['s-pipeline', 's-security', 's-roadmap'].includes(target))
        return saved ?? { top: 0 }
      const el = document.getElementById(target)
      if (!el) return saved ?? { top: 0 }
      if (target === 's-security') {
        const panel = document.querySelector<HTMLDetailsElement>('details[data-topic="security"]')
        if (panel) panel.open = true
      }
      if (saved) return saved
      el.focus({ preventScroll: true })
      return {
        el,
        top: parseFloat(getComputedStyle(el).scrollMarginTop),
        behavior:
          from.meta.section && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'smooth'
            : 'instant',
      }
    },
  })
  router.beforeEach((to) => {
    if (to.name === 'runs' && to.hash) return { name: 'runs', query: to.query, replace: true }
  })
  return router
}
