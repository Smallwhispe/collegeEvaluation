export const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8080'

export const USE_MOCK =
  String(import.meta.env.VITE_USE_MOCK ?? '').toLowerCase() === 'true' ||
  String(import.meta.env.VITE_USE_MOCK ?? '') === '1' ||
  API_BASE === 'mock'

export const authToken = {
  get: () => localStorage.getItem('auth_token'),
  set: (t: string) => localStorage.setItem('auth_token', t),
  clear: () => localStorage.removeItem('auth_token'),
}

const USER_KEY = 'auth_user'

export function loadUser(): LoginResponse | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as LoginResponse) : null
  } catch {
    return null
  }
}

export function saveUser(u: LoginResponse) {
  localStorage.setItem(USER_KEY, JSON.stringify(u))
}

export function clearUser() {
  localStorage.removeItem(USER_KEY)
}

export type LoginResponse = {
  userId: number
  username: string
  displayName: string
  role: 'admin' | 'user'
  token: string
}

type MockMatcher = (pathname: string, params: URLSearchParams) => unknown | null

const matchers: MockMatcher[] = []

export function registerMockHandler(m: MockMatcher) {
  matchers.push(m)
}

function mockGet<T>(path: string): T {
  const u = new URL(`http://mock${path}`)
  for (const m of matchers) {
    const result = m(u.pathname, u.searchParams)
    if (result !== null) return result as T
  }
  throw new Error(`mock 未实现接口: ${path}`)
}

export async function apiGet<T>(path: string): Promise<T> {
  if (USE_MOCK) return mockGet<T>(path)
  const headers: Record<string, string> = {}
  const token = authToken.get()
  if (token) headers['Authorization'] = `Bearer ${token}`
  try {
    const res = await fetch(`${API_BASE}${path}`, { credentials: 'include', headers })
    if (!res.ok) throw new Error(await res.text())
    return (await res.json()) as T
  } catch (e) {
    console.warn('API 请求失败，已回退到 mock 数据：', path, e)
    return mockGet<T>(path)
  }
}
