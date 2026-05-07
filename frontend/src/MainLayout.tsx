import { useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { authToken, type LoginResponse, loadUser, saveUser, clearUser } from './api'
import { CollegeDetailPage } from './pages/eval/CollegeDetailPage'
import { CollegeRadarPage } from './pages/eval/CollegeRadarPage'
import { CollegesPage } from './pages/eval/CollegesPage'
import { RectificationPage } from './pages/rectification/RectificationPage'
import { CadrePage } from './pages/cadre/CadrePage'
import { LetterPage } from './pages/letter/LetterPage'
import { InspectionPage } from './pages/inspection/InspectionPage'
import { AchievementPage } from './pages/achievement/AchievementPage'
import { HomePage } from './pages/home/HomePage'
import { WelcomePage } from './pages/welcome/WelcomePage'

const TABS_BEFORE_LOGIN = [
  { key: 'home', label: '首页' },
] as const

const TABS_AFTER_LOGIN = [
  { key: 'eval', label: '学院发展评估' },
  { key: 'rectification', label: '巡视整改' },
  { key: 'inspection', label: '校区巡查' },
  { key: 'achievement', label: '成果运用' },
  { key: 'cadre', label: '巡视干部' },
  { key: 'letter', label: '受理信访' },
] as const

type TabKey = 'home' | 'welcome' | 'eval' | 'rectification' | 'inspection' | 'achievement' | 'cadre' | 'letter'

export function MainLayout() {
  const nav = useNavigate()
  const [user, setUser] = useState<LoginResponse | null>(() => {
    const saved = loadUser()
    if (saved && authToken.get()) return saved
    clearUser()
    authToken.clear()
    return null
  })
  const [activeTab, setActiveTab] = useState<TabKey>(() => loadUser() ? 'welcome' : 'home')

  const handleLogin = (u: LoginResponse) => {
    setUser(u)
    authToken.set(u.token)
    saveUser(u)
    setActiveTab('welcome')
    nav('/', { replace: true })
  }

  const handleLogout = () => {
    setUser(null)
    authToken.clear()
    clearUser()
    setActiveTab('home')
    nav('/', { replace: true })
  }

  const handleTabClick = (key: TabKey) => {
    setActiveTab(key)
    if (key === 'eval') nav('/', { replace: true })
  }

  const handleBrandClick = () => {
    if (user) {
      setActiveTab('welcome')
      nav('/', { replace: true })
    }
  }

  const tabs = user ? TABS_AFTER_LOGIN : TABS_BEFORE_LOGIN

  return (
    <div className="app">
      <div className="layout">
        <aside className="sidebar">
          <div
            className="sidebar-brand"
            style={{ cursor: user ? 'pointer' : 'default' }}
            onClick={handleBrandClick}
          >
            学院发展评估系统
          </div>
          <nav className="sidebar-nav">
            {tabs.map((t) => (
              <button
                key={t.key}
                className={`sidebar-tab ${activeTab === t.key ? 'active' : ''}`}
                onClick={() => handleTabClick(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>
          {user && (
            <div className="sidebar-footer">
              <div className="sidebar-footer-icon">{user.role === 'admin' ? '👤' : '👥'}</div>
              <div className="sidebar-footer-text">
                {user.role === 'admin' ? '管理员' : '用户'}
                <strong>{user.displayName}</strong>
              </div>
              <button className="sidebar-logout" onClick={handleLogout} title="退出登录">
                退出
              </button>
            </div>
          )}
        </aside>
        <main className="main-content">
          {user && activeTab !== 'welcome' && activeTab !== 'home' && (
            <div style={{ padding: '10px 24px 6px', display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => { setActiveTab('welcome'); nav('/', { replace: true }) }}>
                ← 返回首页
              </button>
            </div>
          )}
          {activeTab === 'home' && <HomePage onLogin={handleLogin} />}
          {activeTab === 'welcome' && <WelcomePage />}
          {activeTab === 'eval' && (
            <Routes>
              <Route path="/" element={<CollegesPage role={user?.role} />} />
              <Route path="/college/:collegeId" element={<CollegeRadarPage />} />
              <Route path="/college/:collegeId/detail" element={<CollegeDetailPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          )}
          {activeTab === 'rectification' && <RectificationPage />}
          {activeTab === 'inspection' && <InspectionPage />}
          {activeTab === 'achievement' && <AchievementPage />}
          {activeTab === 'cadre' && <CadrePage />}
          {activeTab === 'letter' && <LetterPage />}
        </main>
      </div>
    </div>
  )
}
