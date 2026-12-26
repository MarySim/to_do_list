import { defineStore } from 'pinia';
import { useUserStore } from './user';

export const useTodoStore = defineStore('todo-by-user', {
  state: () => ({ tasks: [] }),
  getters: {
    currentTasks(state) {
      const owner = useUserStore().currentUser;
      return owner ? state.tasks.filter(task => task.ownerId === owner.id) : [];
    },
  },
  actions: {
    add(title) {
      const owner = useUserStore().currentUser;
      if (owner) this.tasks.push({ id: crypto.randomUUID(), ownerId: owner.id, title, done: false });
    },
    rename(id, title) {
      const task = this.currentTasks.find(item => item.id === id);
      if (task) task.title = title;
    },
    toggle(id, done) {
      const task = this.currentTasks.find(item => item.id === id);
      if (task) task.done = done;
    },
    remove(id) {
      const task = this.currentTasks.find(item => item.id === id);
      if (task) this.tasks = this.tasks.filter(item => item !== task);
    },
  },
  persist: true,
});
