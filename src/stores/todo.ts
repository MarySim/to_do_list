import { defineStore } from 'pinia'
import type { TodoState } from '../types/todo'
import { deserializeTodo } from '../storage/persisted'
import { useUserStore } from './user'

export const useTodoStore = defineStore('todo-by-user', {
  state: (): TodoState => ({ tasks: [] }),
  getters: {
    currentTasks(state) {
      const owner = useUserStore().currentUser
      return owner
        ? state.tasks.filter((task) => task.ownerId === owner.id)
        : []
    }
  },
  actions: {
    add(title: string) {
      const owner = useUserStore().currentUser
      if (owner)
        this.tasks.push({
          id: crypto.randomUUID(),
          ownerId: owner.id,
          title,
          done: false
        })
    },
    rename(id: string, title: string) {
      const task = this.currentTasks.find((item) => item.id === id)
      if (task) task.title = title
    },
    toggle(id: string, done: boolean) {
      const task = this.currentTasks.find((item) => item.id === id)
      if (task) task.done = done
    },
    remove(id: string) {
      const task = this.currentTasks.find((item) => item.id === id)
      if (task) this.tasks = this.tasks.filter((item) => item !== task)
    }
  },
  persist: {
    serializer: { serialize: JSON.stringify, deserialize: deserializeTodo }
  }
})
