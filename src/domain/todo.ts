export type Priority = 0 | 1 | 2 | 3

export interface TodoDraft {
  title: string
  priority?: number
  startDate?: string | null
  dueDate?: string | null
  tags?: readonly string[]
}

export interface TodoDetails extends TodoDraft {
  priority: Priority
  startDate: string | null
  dueDate: string | null
  tags: string[]
}

export interface Todo extends TodoDetails {
  id: string
  ownerId: string
  done: boolean
}

export function isPriority(value: unknown): value is Priority {
  return value === 0 || value === 1 || value === 2 || value === 3
}

export function isLocalDateTime(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ||
    value.length !== 16
  )
    return false
  const year = Number(value.slice(0, 4))
  const month = Number(value.slice(5, 7))
  const day = Number(value.slice(8, 10))
  const hours = Number(value.slice(11, 13))
  const minutes = Number(value.slice(14, 16))
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [
    31,
    leap ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31
  ]
  return (
    year > 0 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= (daysInMonth[month - 1] ?? 0) &&
    hours <= 23 &&
    minutes <= 59
  )
}

export type Validation = { details: TodoDetails } | { error: string }

export function validateTodo(draft: TodoDraft): Validation {
  const { priority = 0, startDate = null, dueDate = null, tags = [] } = draft
  const title = draft.title.trim()
  if (!title) return { error: 'Введите название задачи.' }
  if (title.length > 200)
    return { error: 'Название должно содержать не больше 200 символов.' }
  if (!isPriority(priority))
    return { error: 'Выберите целый приоритет от 0 до 3.' }
  if (startDate !== null && !isLocalDateTime(startDate))
    return { error: 'Укажите корректные дату и время начала.' }
  if (dueDate !== null && !isLocalDateTime(dueDate))
    return { error: 'Укажите корректные дату и время дедлайна.' }
  if (startDate && dueDate && dueDate < startDate)
    return { error: 'Дедлайн не может быть раньше начала задачи.' }
  const normalizedTags = [
    ...new Set(tags.map((tag) => tag.trim()).filter(Boolean))
  ]
  return {
    details: {
      title,
      priority,
      startDate,
      dueDate,
      tags: normalizedTags
    }
  }
}
