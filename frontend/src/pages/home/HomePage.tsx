import { FormEvent, useState } from 'react'
import { api, type LoginResponse } from '../../api'

type Props = {
  onLogin: (user: LoginResponse) => void
}

const QUICK_USERS: { username: string; role: string }[] = [
  { username: 'admin',  role: '管理员' },
  { username: 'zhang',  role: '管理员' },
  { username: 'li',     role: '管理员' },
  { username: 'wang',   role: '管理员' },
  { username: 'zhao',   role: '管理员' },
  { username: 'user01', role: '普通用户' },
  { username: 'user02', role: '普通用户' },
  { username: 'user03', role: '普通用户' },
  { username: 'user04', role: '普通用户' },
  { username: 'user05', role: '普通用户' },
]

export function HomePage({ onLogin }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError('请输入用户名和密码')
      return
    }
    setError(null)
    setLoading(true)
    try {
      const user = await api.login({ username: username.trim(), password })
      onLogin(user)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = async (quickUser: string) => {
    setError(null)
    setLoading(true)
    try {
      const user = await api.login({ username: quickUser, password: '123456' })
      onLogin(user)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <img src="/hit-logo.svg" alt="哈工大校徽" style={{ width: 64, height: 64 }} />
          </div>
          <h1 className="login-title">学院发展评估系统</h1>
          <p className="login-subtitle">请登录以继续使用</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <label className="login-field">
            <span>用户名</span>
            <input
              className="input login-input"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />
          </label>
          <label className="login-field">
            <span>密码</span>
            <input
              className="input login-input"
              type="password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <div className="login-error">{error}</div>}

          <button className="btn btn-primary login-btn" type="submit" disabled={loading}>
            {loading ? '登录中…' : '登录'}
          </button>
        </form>

        <div className="login-quick">
          <div className="login-quick-title">快速登录（默认密码: 123456）</div>
          <div className="login-quick-list">
            {QUICK_USERS.map((u) => (
              <button
                key={u.username}
                className="login-quick-chip"
                onClick={() => handleQuickLogin(u.username)}
                disabled={loading}
              >
                <span className="login-quick-role">{u.role}</span>
                {u.username}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
