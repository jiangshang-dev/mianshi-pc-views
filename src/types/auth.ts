export interface EmailCodeLoginRequest {
  email: string
  code: string
}

export interface PasswordLoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  confirmPassword: string
}

export type AuthLoginTab = 'email' | 'password'
