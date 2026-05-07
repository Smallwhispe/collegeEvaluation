import { API_BASE, USE_MOCK, type LoginResponse } from './mock'

export type LoginRequest = {
  username: string
  password: string
}

type MockUser = {
  userId: number
  username: string
  displayName: string
  role: 'admin' | 'user'
  token: string
  password: string
}

export type CurrentUser = LoginResponse | null

const MOCK_USERS: MockUser[] = [
  { userId: 1,  username: 'admin',  password: '123456', displayName: '张管理', role: 'admin', token: 'tok-admin-001' },
  { userId: 2,  username: 'zhang',  password: '123456', displayName: '张建国', role: 'admin', token: 'tok-admin-002' },
  { userId: 3,  username: 'li',     password: '123456', displayName: '李爱民', role: 'admin', token: 'tok-admin-003' },
  { userId: 4,  username: 'wang',   password: '123456', displayName: '王校办', role: 'admin', token: 'tok-admin-004' },
  { userId: 5,  username: 'zhao',   password: '123456', displayName: '赵评估', role: 'admin', token: 'tok-admin-005' },
  { userId: 6,  username: 'user01', password: '123456', displayName: '陈老师', role: 'user',  token: 'tok-user-001' },
  { userId: 7,  username: 'user02', password: '123456', displayName: '刘老师', role: 'user',  token: 'tok-user-002' },
  { userId: 8,  username: 'user03', password: '123456', displayName: '孙老师', role: 'user',  token: 'tok-user-003' },
  { userId: 9,  username: 'user04', password: '123456', displayName: '周老师', role: 'user',  token: 'tok-user-004' },
  { userId: 10, username: 'user05', password: '123456', displayName: '吴老师', role: 'user',  token: 'tok-user-005' },
]

function mockLogin(req: LoginRequest): LoginResponse {
  const u = MOCK_USERS.find((m) => m.username === req.username && m.password === req.password)
  if (!u) throw new Error('用户名或密码错误')
  const { password: _, ...user } = u
  return user
}

export const authApi = {
  login: async (req: LoginRequest): Promise<LoginResponse> => {
    if (USE_MOCK) return mockLogin(req)
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        credentials: 'include',
      })
      if (!res.ok) throw new Error(await res.text())
      return (await res.json()) as LoginResponse
    } catch (e) {
      console.warn('登录 API 请求失败，已回退到 mock：', e)
      return mockLogin(req)
    }
  },
}
