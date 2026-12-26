import { defineStore } from 'pinia'
import type { Registration, UserState } from '../types/user'
import { deserializeUser } from '../storage/persisted'

const normalizeEmail = (email: string) => email.trim().toLowerCase()
const encoder = new TextEncoder()

async function derivePassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations: 600_000,
      salt: encoder.encode(salt)
    },
    key,
    256
  )
  return Array.from(new Uint8Array(bits), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('')
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({ accounts: [], sessionId: null }),
  getters: {
    currentUser: (state) =>
      state.accounts.find((account) => account.id === state.sessionId) ?? null
  },
  actions: {
    async register({ email, password, confirmation }: Registration) {
      const address = normalizeEmail(email)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(address))
        return 'Введите корректный email.'
      if (!password.trim()) return 'Введите пароль.'
      if (password !== confirmation) return 'Пароли не совпадают.'
      if (this.accounts.some((account) => account.email === address))
        return 'Аккаунт с таким email уже существует.'
      const salt = crypto.randomUUID()
      const passwordHash = await derivePassword(password, salt)
      if (this.accounts.some((account) => account.email === address))
        return 'Аккаунт с таким email уже существует.'
      this.accounts.push({
        id: crypto.randomUUID(),
        email: address,
        salt,
        passwordHash
      })
      return null
    },
    async login(email: string, password: string) {
      const address = normalizeEmail(email)
      const account = this.accounts.find((item) => item.email === address)
      if (
        !account ||
        (await derivePassword(password, account.salt)) !== account.passwordHash
      ) {
        return 'Неверный email или пароль.'
      }
      this.sessionId = account.id
      return null
    },
    logout() {
      this.sessionId = null
    }
  },
  persist: {
    serializer: { serialize: JSON.stringify, deserialize: deserializeUser }
  }
})
