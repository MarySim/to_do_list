import type { Todo } from '../domain/todo'

export interface TodoRepository {
  load(ownerId: string): Todo[]
  save(ownerId: string, tasks: readonly Todo[]): void
}
