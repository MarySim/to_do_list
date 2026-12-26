export interface Account {
  id: string
  email: string
  salt: string
  passwordHash: string
}

export interface UserState {
  accounts: Account[]
  sessionId: string | null
}

export interface Registration {
  email: string
  password: string
  confirmation: string
}
