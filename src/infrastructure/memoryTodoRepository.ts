import type { TodoRepository } from '../application/TodoRepository'
import type { Todo } from '../domain/todo'

function copyTask(task: Todo): Todo {
  return { ...task, tags: [...task.tags] }
}

export function createMemoryTodoRepository(): TodoRepository {
  const tasksByOwner = new Map<string, Todo[]>()
  return {
    load(ownerId) {
      return (tasksByOwner.get(ownerId) ?? []).map(copyTask)
    },
    save(ownerId, tasks) {
      tasksByOwner.set(
        ownerId,
        tasks.filter((task) => task.ownerId === ownerId).map(copyTask)
      )
    }
  }
}
