<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import ThemeToggle from './components/ThemeToggle.vue'
import { useUserStore } from './stores/user'

const user = useUserStore()
const route = useRoute()
const router = useRouter()
const dark = ref(document.documentElement.dataset.theme === 'dark')

watch(dark, (value) => {
  const theme = value ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem('todo-theme', theme)
  } catch {
    // The theme still works for the current page.
  }
})

watch(
  () => route.name,
  async () => {
    await nextTick()
    document.querySelector<HTMLElement>('main h1')?.focus()
  }
)

function logout() {
  user.logout()
  router.replace({ name: 'login' })
}
</script>

<template>
  <header class="site-header">
    <nav class="site-nav" aria-label="Основная навигация">
      <RouterLink v-if="user.currentUser" :to="{ name: 'todo' }"
        >Задачи</RouterLink
      >
      <template v-else>
        <RouterLink :to="{ name: 'login' }">Вход</RouterLink>
        <RouterLink :to="{ name: 'register' }">Регистрация</RouterLink>
      </template>
      <RouterLink :to="{ name: 'about' }">О приложении</RouterLink>
    </nav>
    <div class="site-actions">
      <ThemeToggle :dark="dark" @toggle="dark = !dark" />
      <button
        v-if="user.currentUser"
        class="button"
        type="button"
        @click="logout"
      >
        Выйти
      </button>
    </div>
  </header>
  <RouterView />
</template>
