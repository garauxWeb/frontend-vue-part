import { createRouter, createWebHistory } from 'vue-router/auto'
import { routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth/auth.js'
import { taskApi } from '@/api/tasks'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, behavior: 'smooth' }
  }
})

router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('auth_token')
  const isAuthenticated = !!token

  // Redirect to 404 if the route is not recognized
  if (to.matched.length === 0) {
    next('/404')
    return
  }

  // Guest-only routes (login, register): redirect to home if already authenticated
  if (to.meta.guest) {
    next(isAuthenticated ? '/' : undefined)
    return
  }

  // All other routes require authentication
  if (!isAuthenticated) {
    next('/login')
    return
  }

  // Admin-only routes: redirect to home if user is not an administrator
  if (to.path === '/user/create' || to.meta.requiresAdmin) {
    const authStore = useAuthStore()
    if (!authStore.isAdministrator) {
      next('/')
      return
    }
  }

  // Task ownership check: verify the user has access to the requested task
  const taskIdMatch = to.path.match(/^\/tasks\/(\d+)$/)

  if (taskIdMatch) {
    const taskId = parseInt(taskIdMatch[1])
    try {
      await taskApi.getById(taskId)
      next()
    } catch (error) {
      if (error.response?.status === 403 || error.response?.status === 404) {
        next('/tasks')
      } else {
        next()
      }
    }
    return
  }

  next()
})

export default router
