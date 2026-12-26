import { createRouter, createWebHashHistory } from 'vue-router'
import type { Pinia } from 'pinia'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    guestOnly?: boolean
    requiresUser?: boolean
  }
}
import { useUserStore } from '../stores/user'
import LoginPage from '../pages/LoginPage.vue'
import RegisterPage from '../pages/RegisterPage.vue'
import TodoPage from '../pages/TodoPage.vue'
import AboutPage from '../pages/AboutPage.vue'

export function makeRouter(pinia: Pinia) {
  const router = createRouter({
    history: createWebHashHistory(),
    routes: [
      {
        path: '/login',
        name: 'login',
        component: LoginPage,
        meta: { title: 'Вход', guestOnly: true }
      },
      {
        path: '/register',
        name: 'register',
        component: RegisterPage,
        meta: { title: 'Регистрация', guestOnly: true }
      },
      {
        path: '/todo',
        name: 'todo',
        component: TodoPage,
        meta: { title: 'Список задач', requiresUser: true }
      },
      {
        path: '/about',
        name: 'about',
        component: AboutPage,
        meta: { title: 'О приложении' }
      },
      { path: '/:pathMatch(.*)*', redirect: { name: 'todo' } }
    ]
  })
  router.beforeEach((to) => {
    const signedIn = Boolean(useUserStore(pinia).currentUser)
    if (to.meta.requiresUser && !signedIn) return { name: 'login' }
    if (to.meta.guestOnly && signedIn) return { name: 'todo' }
  })
  router.afterEach((to) => {
    document.title = (to.meta.title ?? 'Задачи') + ' · To-do List'
  })
  return router
}
