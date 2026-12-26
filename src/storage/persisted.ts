import type { Account, UserState } from '../types/user'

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
