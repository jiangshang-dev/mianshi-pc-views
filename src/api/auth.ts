import { authApi as coreAuthApi } from '@/api'
import type {
  EmailCodeLoginRequest,
  PasswordLoginRequest,
  RegisterRequest,
} from '@/types/auth'

/** 认证接口：复用现有 http 封装，与鸿蒙 App 同一套后端 */
export const authApi = {
  sendEmailCode: (email: string, scene = 'login') => coreAuthApi.sendEmailCode(email, scene),

  emailCodeLogin: (data: EmailCodeLoginRequest) =>
    coreAuthApi.emailLogin(data.email, data.code),

  passwordLogin: (data: PasswordLoginRequest) =>
    coreAuthApi.passwordLogin(data.username, data.password),

  register: (data: RegisterRequest) =>
    coreAuthApi.register(data.username, data.password, data.confirmPassword),

  logout: () => Promise.resolve(),

  getUserInfo: () => coreAuthApi.info(),

  sendResetCode: (account: string) => coreAuthApi.sendResetCode(account),

  resetPassword: (payload: {
    account: string
    code: string
    newPassword: string
    confirmPassword: string
  }) => coreAuthApi.resetPassword(payload),
}

export default authApi
