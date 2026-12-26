import { createTodoService } from '../application/todoService'
import { createLocalStorageTodoRepository } from '../infrastructure/localStorageTodoRepository'

const repository = createLocalStorageTodoRepository({
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value)
})

export const todoService = createTodoService(repository, () =>
  crypto.randomUUID()
)
