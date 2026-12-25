const taskKey = 'todo-tasks';
const list = document.querySelector('[data-list]');
const search = document.querySelector('[data-search]');
const empty = document.querySelector('[data-empty]');
const status = document.querySelector('[data-status]');
const add = document.querySelector('[data-add]');
const template = document.querySelector('[data-task-template]');
const dialog = document.querySelector('[data-dialog]');
const form = document.querySelector('[data-form]');
const titleInput = form.elements.title;
const themeToggle = document.querySelector('[data-theme-toggle]');
let editingId = null;
let opener;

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

let tasks = readTasks();

function saveTasks(message) {
  try {
    localStorage.setItem(taskKey, JSON.stringify(tasks));
    status.textContent = message;
  } catch {
    status.textContent = message + ' Хранилище недоступно.';
  }
}

function render() {
  const query = search.value.trim().toLocaleLowerCase('ru');
  const visible = tasks.filter(task => task.title.toLocaleLowerCase('ru').includes(query))
    .sort((first, second) => Number(first.done) - Number(second.done));
  empty.textContent = visible.length ? '' : query ? 'Задачи не найдены.' : 'Список пока пуст.';
  empty.hidden = visible.length > 0;
  list.replaceChildren(...visible.map((task, index) => {
    const row = template.content.firstElementChild.cloneNode(true);
    row.dataset.task = task.id;
    row.dataset.completed = String(task.done);
    const checkbox = row.querySelector('[data-done]');
    const title = row.querySelector('[data-title]');
    checkbox.id = 'task-check-' + index;
    checkbox.checked = task.done;
    title.htmlFor = checkbox.id;
    title.textContent = task.title;
    row.querySelector('[data-edit]').setAttribute('aria-label', 'Изменить задачу «' + task.title + '»');
    row.querySelector('[data-delete]').setAttribute('aria-label', 'Удалить задачу «' + task.title + '»');
    return row;
  }));
}

function focusTask(id, action) {
  const row = Array.from(list.children).find(item => item.dataset.task === id);
  (row?.querySelector(action) ?? add).focus();
}

function openEditor(button, task) {
  opener = button;
  editingId = task?.id ?? null;
  document.querySelector('#dialog-title').textContent = task ? 'Редактирование задачи' : 'Новая задача';
  titleInput.value = task?.title ?? '';
  titleInput.setCustomValidity('');
  dialog.showModal();
  titleInput.focus();
}

add.addEventListener('click', () => openEditor(add));
search.addEventListener('input', render);
document.querySelector('[data-cancel]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (opener?.isConnected) opener.focus();
  else focusTask(editingId, '[data-edit]');
});
titleInput.addEventListener('input', () => titleInput.setCustomValidity(''));

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity('Введите название задачи.');
    titleInput.reportValidity();
    return;
  }
  if (editingId === null) {
    tasks.push({ id: crypto.randomUUID(), title, done: false });
    saveTasks('Задача добавлена.');
  } else {
    tasks.find(task => task.id === editingId).title = title;
    saveTasks('Задача обновлена.');
  }
  render();
  dialog.close();
});

list.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const row = button.closest('[data-task]');
  const task = tasks.find(item => item.id === row.dataset.task);
  if (button.hasAttribute('data-edit')) {
    openEditor(button, task);
  } else if (button.hasAttribute('data-delete')) {
    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    tasks = tasks.filter(item => item !== task);
    saveTasks('Задача удалена.');
    render();
    focusTask(neighbor?.dataset.task, '[data-delete]');
  }
});

list.addEventListener('change', event => {
  if (!event.target.matches('[data-done]')) return;
  const id = event.target.closest('[data-task]').dataset.task;
  const task = tasks.find(item => item.id === id);
  task.done = event.target.checked;
  saveTasks(task.done ? 'Задача выполнена.' : 'Задача снова активна.');
  render();
  focusTask(id, '[data-done]');
});

function updateThemeButton() {
  themeToggle.setAttribute('aria-pressed', String(document.documentElement.dataset.theme === 'dark'));
}

themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('todo-theme', theme);
  } catch {
    status.textContent = 'Тема изменена. Сохранение недоступно.';
  }
  updateThemeButton();
});

updateThemeButton();
render();
