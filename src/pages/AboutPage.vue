<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useTodoStore } from '../stores/todo'
import { useUserStore } from '../stores/user'

const user = useUserStore()
const tasks = useTodoStore()
const completed = computed(
  () => tasks.currentTasks.filter((task) => task.done).length
)
</script>

<template>
  <main class="board">
    <h1 tabindex="-1">О приложении</h1>
    <div class="about-grid">
      <section class="info-panel">
        <h2>Как появился To-do</h2>
        <p>
          Список задач разработан для лабораторных работ КемГУ. Сначала он
          работал на обычном JavaScript, затем был перенесён на Vue 3. В этой
          версии появились страницы и отдельный список у каждого пользователя.
        </p>
      </section>
      <section class="info-panel">
        <h2>Где хранятся данные</h2>
        <p>
          Аккаунты, задачи и тема сохраняются в этом браузере. Для учебного
          входа используйте вымышленный email и пароль.
        </p>
        <p v-if="user.currentUser">
          Ваши задачи: выполнено {{ completed }} из
          {{ tasks.currentTasks.length }}.
        </p>
        <RouterLink :to="{ name: 'todo' }">{{
          user.currentUser ? 'К моим задачам' : 'Войти и открыть задачи'
        }}</RouterLink>
      </section>
    </div>
  </main>
</template>
