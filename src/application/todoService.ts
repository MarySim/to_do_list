import type { Todo, TodoDraft } from '../domain/todo'
import { validateTodo } from '../domain/todo'
import type { TodoRepository } from './TodoRepository'

export type TodoResult = { tasks: Todo[] } | { error: string }

export function createTodoService(
  repository: TodoRepository,
  makeId: () => string
) {
  function load(ownerId: string): TodoResult {
    try {
      return { tasks: repository.load(ownerId) }
    } catch {
      return {
        error:
          'Не удалось прочитать задачи. Проверьте доступ к хранилищу браузера.'
      }
    }
  }

  function change(
    ownerId: string,
    update: (tasks: Todo[]) => Todo[] | null
  ): TodoResult {
    const current = load(ownerId)
    if ('error' in current) return current
    const tasks = update(current.tasks)
    if (!tasks) return { error: 'Задача больше не найдена.' }
    try {
      repository.save(ownerId, tasks)
      return { tasks }
    } catch {
      return {
        error:
          'Не удалось сохранить задачи. Проверьте доступ к хранилищу браузера.'
      }
    }
  }

  function updateTask(
    ownerId: string,
    id: string,
    update: (task: Todo) => Todo
  ): TodoResult {
    return change(ownerId, (tasks) => {
      if (!tasks.some((task) => task.id === id)) return null
      return tasks.map((task) => (task.id === id ? update(task) : task))
    })
  }

  return {
    load,
    create(ownerId: string, draft: TodoDraft): TodoResult {
      const validation = validateTodo(draft)
      if ('error' in validation) return validation
      const task: Todo = {
        id: makeId(),
        ownerId,
        done: false,
        ...validation.details
      }
      return change(ownerId, (tasks) => [...tasks, task])
    },
    edit(ownerId: string, id: string, draft: TodoDraft): TodoResult {
      const validation = validateTodo(draft)
      if ('error' in validation) return validation
      return updateTask(ownerId, id, (task) => ({
        ...task,
        ...validation.details
      }))
    },
    complete(ownerId: string, id: string, done: boolean): TodoResult {
      return updateTask(ownerId, id, (task) => ({ ...task, done }))
    },
    remove(ownerId: string, id: string): TodoResult {
      return change(ownerId, (tasks) => {
        const remaining = tasks.filter((task) => task.id !== id)
        return remaining.length < tasks.length ? remaining : null
      })
    }
  }
}
