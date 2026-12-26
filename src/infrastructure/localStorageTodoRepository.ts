import type { TodoRepository } from '../application/TodoRepository'
import { isLocalDateTime, isPriority } from '../domain/todo'
import type { Todo } from '../domain/todo'

const storageKey = 'todo-by-user'

function readTodo(value: unknown): Todo | null {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !('ownerId' in value) ||
    typeof value.ownerId !== 'string' ||
    !('title' in value) ||
    typeof value.title !== 'string' ||
    !('done' in value) ||
    typeof value.done !== 'boolean'
  )
    return null

  const startDate =
    'startDate' in value && isLocalDateTime(value.startDate)
      ? value.startDate
      : null
  const dueDate =
    'dueDate' in value && isLocalDateTime(value.dueDate) ? value.dueDate : null
  const tags =
    'tags' in value && Array.isArray(value.tags)
      ? value.tags
          .filter((tag: unknown): tag is string => typeof tag === 'string')
          .map((tag) => tag.trim())
          .filter(Boolean)
      : []

  return {
    id: value.id,
    ownerId: value.ownerId,
    title: value.title,
    done: value.done,
    startDate,
    dueDate: startDate && dueDate && dueDate < startDate ? null : dueDate,
    priority:
      'priority' in value && isPriority(value.priority) ? value.priority : 0,
    tags: [...new Set(tags)]
  }
}

function readTasks(serialized: string | null): Todo[] {
  if (serialized === null) return []
  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    return []
  }
  if (
    typeof value !== 'object' ||
    value === null ||
    !('tasks' in value) ||
    !Array.isArray(value.tasks)
  )
    return []
  const owners = new Map<string, Set<string>>()
  const tasks: Todo[] = []
  for (const raw of value.tasks) {
    const task = readTodo(raw)
    if (!task) continue
    const ids = owners.get(task.ownerId) ?? new Set<string>()
    if (ids.has(task.id)) continue
    ids.add(task.id)
    owners.set(task.ownerId, ids)
    tasks.push(task)
  }
  return tasks
}

export function createLocalStorageTodoRepository(
  storage: Pick<Storage, 'getItem' | 'setItem'>
): TodoRepository {
  return {
    load(ownerId) {
      return readTasks(storage.getItem(storageKey)).filter(
        (task) => task.ownerId === ownerId
      )
    },
    save(ownerId, tasks) {
      const otherTasks = readTasks(storage.getItem(storageKey)).filter(
        (task) => task.ownerId !== ownerId
      )
      const ownedTasks = tasks.filter((task) => task.ownerId === ownerId)
      storage.setItem(
        storageKey,
        JSON.stringify({ tasks: [...otherTasks, ...ownedTasks] })
      )
    }
  }
}
