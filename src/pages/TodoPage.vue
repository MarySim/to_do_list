<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Todo, TodoDraft } from '../domain/todo'
import { selectTodos } from '../domain/todoRules'
import type { TodoView } from '../domain/todoRules'
import SearchBar from '../components/SearchBar.vue'
import TodoList from '../components/TodoList.vue'
import TodoDialog from '../components/TodoDialog.vue'
import { useTodoStore } from '../stores/todo'

const tabs: { id: TodoView; label: string }[] = [
  { id: 'search', label: 'Поиск' },
  { id: 'all', label: 'Все' },
  { id: 'today', label: 'На сегодня' },
  { id: 'week', label: 'Грядущие' },
  { id: 'completed', label: 'Выполненные' }
]
const tasks = useTodoStore()
const view = ref<TodoView>('all')
const query = ref('')
const tag = ref('')
const showTodayCompleted = ref(false)
const showWeekCompleted = ref(false)
const now = ref(new Date())
const editor = ref<{ task: Todo | null; opener: HTMLElement } | null>(null)
const formError = ref('')
const addButton = ref<HTMLButtonElement | null>(null)
const board = ref<HTMLElement | null>(null)
const status = ref('')
const tags = computed(() =>
  [...new Set(tasks.currentTasks.flatMap((task) => task.tags))].sort((a, b) =>
    a.localeCompare(b, 'ru')
  )
)
const visibleTasks = computed(() =>
  selectTodos(
    tasks.currentTasks,
    {
      view: view.value,
      query: query.value,
      tag: tag.value,
      showCompleted:
        view.value === 'today'
          ? showTodayCompleted.value
          : showWeekCompleted.value
    },
    now.value
  )
)

watch(tags, (available) => {
  if (tag.value && !available.includes(tag.value)) tag.value = ''
})

function refreshClock() {
  now.value = new Date()
}
let clockId: number | undefined
onMounted(() => {
  window.addEventListener('focus', refreshClock)
  clockId = window.setInterval(refreshClock, 30_000)
})
onUnmounted(() => {
  window.removeEventListener('focus', refreshClock)
  window.clearInterval(clockId)
})

function activateTab(id: TodoView) {
  refreshClock()
  view.value = id
}

function navigateTabs(event: KeyboardEvent, index: number) {
  const count = tabs.length
  let next: number
  switch (event.key) {
    case 'ArrowRight':
      next = (index + 1) % count
      break
    case 'ArrowLeft':
      next = (index + count - 1) % count
      break
    case 'Home':
      next = 0
      break
    case 'End':
      next = count - 1
      break
    default:
      return
  }
  event.preventDefault()
  const id = tabs[next]?.id
  if (!id) return
  activateTab(id)
  board.value?.querySelector<HTMLButtonElement>('#todo-tab-' + id)?.focus()
}

function openEditor(task: Todo | null, opener: HTMLElement) {
  formError.value = ''
  editor.value = { task, opener }
}

async function closeEditor() {
  if (!editor.value) return
  const { task, opener } = editor.value
  editor.value = null
  await nextTick()
  const target = opener.isConnected
    ? opener
    : (findControl(task?.id, '[data-edit]') ?? addButton.value)
  target?.focus()
}

function saveTask(draft: TodoDraft) {
  if (!editor.value) return
  const task = editor.value.task
  formError.value = tasks.save(draft, task?.id) ?? ''
  if (formError.value) return
  status.value = task ? 'Задача обновлена.' : 'Задача добавлена.'
  void closeEditor()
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
  if (!tasks.remove(id)) return
  status.value = 'Задача удалена.'
  await nextTick()
  const target = findControl(neighbor?.id, '[data-delete]') ?? addButton.value
  target?.focus()
}

async function toggleTask(id: string, done: boolean) {
  const index = visibleTasks.value.findIndex((task) => task.id === id)
  const neighbor =
    visibleTasks.value[index + 1] ?? visibleTasks.value[index - 1]
  if (!tasks.toggle(id, done)) return
  status.value = done ? 'Задача выполнена.' : 'Задача снова активна.'
  await nextTick()
  const target =
    findControl(id, '[data-done]') ??
    findControl(neighbor?.id, '[data-done]') ??
    addButton.value
  target?.focus()
}
</script>

<template>
  <main ref="board" class="board">
    <header class="board__header">
      <h1 tabindex="-1">Список задач</h1>
      <button
        ref="addButton"
        class="button button--primary"
        type="button"
        data-add
        @click="addButton && openEditor(null, addButton)"
      >
        Добавить задачу
      </button>
    </header>
    <div class="todo-tabs" role="tablist" aria-label="Представления задач">
      <button
        v-for="(tab, index) in tabs"
        :id="'todo-tab-' + tab.id"
        :key="tab.id"
        class="button todo-tab"
        type="button"
        role="tab"
        :aria-selected="tab.id === view"
        :aria-controls="'todo-panel-' + tab.id"
        :tabindex="tab.id === view ? 0 : -1"
        @click="activateTab(tab.id)"
        @keydown="navigateTabs($event, index)"
      >
        {{ tab.label }}
      </button>
    </div>
    <div
      v-for="tab in tabs"
      v-show="tab.id === view"
      :id="'todo-panel-' + tab.id"
      :key="tab.id"
      class="todo-panel"
      role="tabpanel"
      :aria-labelledby="'todo-tab-' + tab.id"
      tabindex="0"
    >
      <template v-if="tab.id === view">
        <div v-if="view === 'search'" class="toolbar todo-filters">
          <SearchBar v-model:query="query" />
          <div>
            <label for="todo-tag">Метка</label>
            <select id="todo-tag" v-model="tag" class="field">
              <option value="">Все метки</option>
              <option v-for="name in tags" :key="name" :value="name">
                {{ name }}
              </option>
            </select>
          </div>
        </div>
        <label v-else-if="view === 'today'" class="todo-check-filter">
          <input
            v-model="showTodayCompleted"
            type="checkbox"
            class="task__check"
          />
          Показать выполненные
        </label>
        <label v-else-if="view === 'week'" class="todo-check-filter">
          <input
            v-model="showWeekCompleted"
            type="checkbox"
            class="task__check"
          />
          Показать выполненные
        </label>
        <TodoList
          :tasks="visibleTasks"
          :searching="view === 'search' && Boolean(query.trim() || tag)"
          @toggle="toggleTask"
          @edit="openEditor"
          @remove="removeTask"
        />
      </template>
    </div>
    <p v-if="tasks.error" class="form-error" role="alert">{{ tasks.error }}</p>
    <p class="visually-hidden" role="status">{{ status }}</p>
  </main>
  <TodoDialog
    v-if="editor"
    :task="editor.task"
    :error="formError"
    @save="saveTask"
    @close="closeEditor"
  />
</template>
