try {
  if (localStorage.getItem('todo-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch {
  // Светлая тема используется по умолчанию.
}
