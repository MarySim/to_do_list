import type { Account, UserState } from '../types/user'
import type { Todo, TodoState } from '../types/todo'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isAccount(value: unknown): value is Account {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.email === 'string' &&
    typeof value.salt === 'string' &&
    typeof value.passwordHash === 'string'
  )
}

function isTodo(value: unknown): value is Todo {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.ownerId === 'string' &&
    typeof value.title === 'string' &&
    typeof value.done === 'boolean'
  )
}

function readRecord(serialized: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(serialized)
    return isRecord(value) ? value : {}
  } catch {
    return {}
  }
}

export function deserializeUser(serialized: string): UserState {
  const value = readRecord(serialized)
  const accounts = Array.isArray(value.accounts)
    ? value.accounts.filter(isAccount)
    : []
  const sessionId =
    typeof value.sessionId === 'string' &&
    accounts.some((account) => account.id === value.sessionId)
      ? value.sessionId
      : null
  return { accounts, sessionId }
}

export function deserializeTodo(serialized: string): TodoState {
  const value = readRecord(serialized)
  return { tasks: Array.isArray(value.tasks) ? value.tasks.filter(isTodo) : [] }
}
