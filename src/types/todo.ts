import type { Todo } from '../domain/todo'

export interface TodoEvents {
  toggle: [id: string, done: boolean]
  edit: [task: Todo, opener: HTMLElement]
  remove: [id: string]
}
