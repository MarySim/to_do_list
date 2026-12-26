<script setup lang="ts">
import type { Todo } from '../types/todo'
import { computed, nextTick, ref } from 'vue'
import SearchBar from '../components/SearchBar.vue'
import TodoList from '../components/TodoList.vue'
import TodoDialog from '../components/TodoDialog.vue'
import { useTodoStore } from '../stores/todo'

const tasks = useTodoStore()
const query = ref('')
const editor = ref<{ task: Todo | null; opener: HTMLElement } | null>(null)
const addButton = ref<HTMLButtonElement | null>(null)
const board = ref<HTMLElement | null>(null)
const status = ref('')
const searchTerm = computed(() => query.value.trim().toLocaleLowerCase('ru'))
const visibleTasks = computed(() =>
  tasks.currentTasks
    .filter((task) =>
      task.title.toLocaleLowerCase('ru').includes(searchTerm.value)
    )
    .sort((first, second) => Number(first.done) - Number(second.done))
)

function openEditor(task: Todo | null, opener: HTMLElement) {
  editor.value = { task, opener }
}

async function closeEditor() {
  if (!editor.value) return
  const { task, opener } = editor.value
  editor.value = null
  await nextTick()
  ;(opener?.isConnected
    ? opener
    : (findControl(task?.id, '[data-edit]') ?? addButton.value)
  )?.focus()
}

function saveTask(title: string) {
  if (!editor.value) return
  const task = editor.value.task
  if (task) tasks.rename(task.id, title)
  else tasks.add(title)
  status.value = task ? 'Задача обновлена.' : 'Задача добавлена.'
}

function findControl(id: string | undefined, selector: string) {
  const row = Array.from(
    board.value?.querySelectorAll<HTMLElement>('[data-task]') ?? []
  ).find((item) => item.dataset.task === id)
  return row?.querySelector<HTMLElement>(selector)
}

async function removeTask(id: string) {
  const index = visibleTasks.value.findIndex((task) => task.id === id)
  const neighbor =
    visibleTasks.value[index + 1] ?? visibleTasks.value[index - 1]
  tasks.remove(id)
  status.value = 'Задача удалена.'
  await nextTick()
  ;(findControl(neighbor?.id, '[data-delete]') ?? addButton.value)?.focus()
}

async function toggleTask(id: string, done: boolean) {
  tasks.toggle(id, done)
  status.value = done ? 'Задача выполнена.' : 'Задача снова активна.'
  await nextTick()
  findControl(id, '[data-done]')?.focus()
}
</script>

<template>
  <main ref="board" class="board">
    <header class="board__header">
      <h1 tabindex="-1">Список задач</h1>
    </header>
    <div class="toolbar">
      <SearchBar v-model:query="query" />
      <button
        ref="addButton"
        class="button button--primary"
        type="button"
        data-add
        @click="addButton && openEditor(null, addButton)"
      >
        Добавить задачу
      </button>
    </div>
    <TodoList
      :tasks="visibleTasks"
      :searching="Boolean(searchTerm)"
      @toggle="toggleTask"
      @edit="openEditor"
      @remove="removeTask"
    />
    <p class="visually-hidden" role="status">{{ status }}</p>
  </main>
  <TodoDialog
    v-if="editor"
    :task="editor.task"
    @save="saveTask"
    @close="closeEditor"
  />
</template>
