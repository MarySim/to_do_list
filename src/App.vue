<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import SearchBar from './components/SearchBar.vue';
import ThemeToggle from './components/ThemeToggle.vue';
import TodoList from './components/TodoList.vue';
import TodoDialog from './components/TodoDialog.vue';

const taskKey = 'todo-tasks';
const themeKey = 'todo-theme';
const tasks = ref(readTasks());
const query = ref('');
const dark = ref(document.documentElement.dataset.theme === 'dark');
const editor = ref(null);
const addButton = ref(null);
const board = ref(null);
const status = ref('');
const searchTerm = computed(() => query.value.trim().toLocaleLowerCase('ru'));
const visibleTasks = computed(() => tasks.value
  .filter(task => task.title.toLocaleLowerCase('ru').includes(searchTerm.value))
  .sort((first, second) => Number(first.done) - Number(second.done)));

function readTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(taskKey));
    if (!Array.isArray(saved)) return [];
    const ids = new Set();
    return saved.filter(task => {
      if (!task || typeof task.id !== 'string' || ids.has(task.id) ||
          typeof task.title !== 'string' || !task.title.trim() || typeof task.done !== 'boolean') return false;
      ids.add(task.id);
      return true;
    });
  } catch {
    return [];
  }
}

function persist(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    status.value = 'Изменения не удалось сохранить в браузере.';
  }
}

watch(tasks, value => persist(taskKey, JSON.stringify(value)), { deep: true });
watch(dark, value => {
  const theme = value ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  persist(themeKey, theme);
});

function openEditor(task, opener) {
  editor.value = { task, opener };
}

async function closeEditor() {
  const { task, opener } = editor.value;
  editor.value = null;
  await nextTick();
  (opener?.isConnected ? opener : findControl(task?.id, '[data-edit]') ?? addButton.value).focus();
}

function saveTask(title) {
  const task = editor.value.task;
  if (task) task.title = title;
  else tasks.value.push({ id: crypto.randomUUID(), title, done: false });
  status.value = task ? 'Задача обновлена.' : 'Задача добавлена.';
}

function findControl(id, selector) {
  const row = Array.from(board.value.querySelectorAll('[data-task]')).find(item => item.dataset.task === id);
  return row?.querySelector(selector);
}

async function removeTask(id) {
  const index = visibleTasks.value.findIndex(task => task.id === id);
  const neighbor = visibleTasks.value[index + 1] ?? visibleTasks.value[index - 1];
  tasks.value = tasks.value.filter(task => task.id !== id);
  status.value = 'Задача удалена.';
  await nextTick();
  (findControl(neighbor?.id, '[data-delete]') ?? addButton.value).focus();
}

async function toggleTask(id, done) {
  const task = tasks.value.find(item => item.id === id);
  task.done = done;
  status.value = done ? 'Задача выполнена.' : 'Задача снова активна.';
  await nextTick();
  findControl(id, '[data-done]')?.focus();
}
</script>

<template>
  <main ref="board" class="board">
    <header class="board__header">
      <h1>Список задач</h1>
      <ThemeToggle :dark="dark" @toggle="dark = !dark" />
    </header>
    <div class="toolbar">
      <SearchBar v-model:query="query" />
      <button ref="addButton" class="button button--primary" type="button" data-add
        @click="openEditor(null, $event.currentTarget)">Добавить задачу</button>
    </div>
    <TodoList :tasks="visibleTasks" :searching="Boolean(searchTerm)"
      @toggle="toggleTask" @edit="openEditor" @remove="removeTask" />
    <p class="visually-hidden" role="status">{{ status }}</p>
  </main>
  <TodoDialog v-if="editor" :task="editor.task" @save="saveTask" @close="closeEditor" />
</template>
