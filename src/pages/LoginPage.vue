<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const user = useUserStore()
const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')
const pending = ref(false)

async function submit() {
  if (pending.value) return
  pending.value = true
  error.value = ''
  try {
    error.value = (await user.login(email.value, password.value)) ?? ''
    if (!error.value) await router.replace({ name: 'todo' })
  } catch {
    error.value = 'Не удалось выполнить вход. Попробуйте ещё раз.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="board">
    <section class="info-panel auth-panel">
      <h1 tabindex="-1">Вход</h1>
      <p v-if="route.query.registered === '1'" role="status">
        Аккаунт создан. Теперь можно войти.
      </p>
      <form class="auth-form" @submit.prevent="submit">
        <label for="login-email">Email</label>
        <input
          id="login-email"
          v-model="email"
          class="field"
          type="email"
          autocomplete="username"
          required
        />
        <label for="login-password">Пароль</label>
        <input
          id="login-password"
          v-model="password"
          class="field"
          type="password"
          autocomplete="current-password"
          required
        />
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <button
          class="button button--primary"
          :disabled="pending"
          type="submit"
        >
          Войти
        </button>
      </form>
      <p>
        Нет аккаунта?
        <RouterLink :to="{ name: 'register' }">Зарегистрироваться</RouterLink>
      </p>
    </section>
  </main>
</template>
