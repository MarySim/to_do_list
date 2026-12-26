<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const user = useUserStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const confirmation = ref('')
const error = ref('')
const pending = ref(false)

async function submit() {
  if (pending.value) return
  pending.value = true
  error.value = ''
  try {
    error.value =
      (await user.register({
        email: email.value,
        password: password.value,
        confirmation: confirmation.value
      })) ?? ''
    if (!error.value)
      await router.replace({ name: 'login', query: { registered: '1' } })
  } catch {
    error.value = 'Не удалось создать аккаунт. Попробуйте ещё раз.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="board">
    <section class="info-panel auth-panel">
      <h1 tabindex="-1">Регистрация</h1>
      <p>Используйте вымышленный email и учебный пароль.</p>
      <form class="auth-form" @submit.prevent="submit">
        <label for="register-email">Email</label>
        <input
          id="register-email"
          v-model="email"
          class="field"
          type="email"
          autocomplete="username"
          required
        />
        <label for="register-password">Пароль</label>
        <input
          id="register-password"
          v-model="password"
          class="field"
          type="password"
          autocomplete="new-password"
          required
        />
        <label for="register-confirmation">Подтвердите пароль</label>
        <input
          id="register-confirmation"
          v-model="confirmation"
          class="field"
          type="password"
          autocomplete="new-password"
          required
        />
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <button
          class="button button--primary"
          :disabled="pending"
          type="submit"
        >
          Создать аккаунт
        </button>
      </form>
      <p>
        Уже есть аккаунт? <RouterLink :to="{ name: 'login' }">Войти</RouterLink>
      </p>
    </section>
  </main>
</template>
