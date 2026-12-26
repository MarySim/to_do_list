import type { Todo } from './todo'

export type TodoView = 'search' | 'all' | 'today' | 'week' | 'completed'

export interface TodoSelection {
  view: TodoView
  query: string
  tag: string
  showCompleted: boolean
}

function compareDates(first: string | null, second: string | null): number {
  if (first === second) return 0
  if (first === null) return 1
  if (second === null) return -1
  return first < second ? -1 : 1
}

function localDay(value: Date): string {
  const year = String(value.getFullYear()).padStart(4, '0')
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return [year, month, day].join('-')
}

function localWeek(now: Date): [string, string] {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const sunday = new Date(monday)
  sunday.setDate(sunday.getDate() + 6)
  return [localDay(monday), localDay(sunday)]
}

export function selectTodos(
  tasks: readonly Todo[],
  selection: TodoSelection,
  now: Date
): Todo[] {
  const term = selection.query.trim().toLocaleLowerCase('ru')
  const [firstDay, lastDay] =
    selection.view === 'week' ? localWeek(now) : [localDay(now), localDay(now)]
  return tasks
    .filter((task) => {
      switch (selection.view) {
        case 'all':
          return true
        case 'completed':
          return task.done
        case 'search':
          return (
            !task.done &&
            task.title.toLocaleLowerCase('ru').includes(term) &&
            (!selection.tag || task.tags.includes(selection.tag))
          )
        case 'today':
        case 'week': {
          const deadline = task.dueDate?.slice(0, 10)
          return (
            deadline !== undefined &&
            deadline >= firstDay &&
            deadline <= lastDay &&
            (!task.done || selection.showCompleted)
          )
        }
      }
    })
    .sort(
      (first, second) =>
        Number(first.done) - Number(second.done) ||
        second.priority - first.priority ||
        compareDates(first.dueDate, second.dueDate) ||
        compareDates(first.startDate, second.startDate)
    )
}
