import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { Todo, TodoDraft } from '../domain/todo'
import type { TodoResult } from '../application/todoService'
import { todoService } from '../setup/todo'
import { useUserStore } from './user'

export const useTodoStore = defineStore('todo', () => {
  const user = useUserStore()
  const currentTasks = ref<Todo[]>([])
  const error = ref('')
  const requireUser = 'Сначала войдите в аккаунт.'

  function apply(result: TodoResult): boolean {
    if ('error' in result) {
      error.value = result.error
      return false
    }
    error.value = ''
    currentTasks.value = result.tasks
    return true
  }

  watch(
    () => user.currentUser?.id,
    (id) => {
      currentTasks.value = []
      error.value = ''
      if (id) apply(todoService.load(id))
    },
    { immediate: true, flush: 'sync' }
  )

  function save(draft: TodoDraft, id?: string): string | null {
    const owner = user.currentUser
    if (!owner) return requireUser
    const result =
      id === undefined
        ? todoService.create(owner.id, draft)
        : todoService.edit(owner.id, id, draft)
    if ('error' in result) return result.error
    apply(result)
    return null
  }

  function remove(id: string): boolean {
    const owner = user.currentUser
    return owner
      ? apply(todoService.remove(owner.id, id))
      : apply({ error: requireUser })
  }

  function toggle(id: string, done: boolean): boolean {
    const owner = user.currentUser
    return owner
      ? apply(todoService.complete(owner.id, id, done))
      : apply({ error: requireUser })
  }

  return { currentTasks, error, save, remove, toggle }
})
