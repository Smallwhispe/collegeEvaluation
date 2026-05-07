import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type CollegeCardDto } from '../../api'

export function CollegesPage({ role }: { role?: string }) {
  const nav = useNavigate()
  const isAdmin = role === 'admin'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<CollegeCardDto[]>([])
  const [search, setSearch] = useState('')

  async function load(q?: string) {
    setLoading(true)
    setError(null)
    try {
      const data = await api.listColleges(q)
      setItems(data)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const [hoveredId, setHoveredId] = useState<number | null>(null)

  return (
    <div className="container">
      <div className="panel">
        <div className="toolbar">
          <div className="search">
            <input
              className="input"
              placeholder="搜索学院（名称/编码）"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void load(search)
              }}
            />
            <button className="btn btn-primary" onClick={() => void load(search)} disabled={loading}>
              搜 索
            </button>
            <button className="btn" onClick={() => void load('')} disabled={loading}>
              重 置
            </button>
          </div>

          {isAdmin && (
            <label className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            导入Excel
            <input
              type="file"
              accept=".xlsx"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                setLoading(true)
                setError(null)
                try {
                  await api.importExcel(f)
                  await load(search)
                } catch (err) {
                  setError((err as Error).message)
                } finally {
                  setLoading(false)
                  e.target.value = ''
                }
              }}
            />
          </label>
          )}
        </div>

        {error ? <div style={{ padding: '0 16px 12px', color: '#ef4444' }}>{error}</div> : null}
        {loading ? <div style={{ padding: '0 16px 12px' }}>加载中…</div> : null}

        <div className="grid">
          {items.map((c) => {
            const isActive = hoveredId === c.id
            const strongPct = Math.max(0, Math.min(100, c.strongScore))
            const weakPct = Math.max(0, Math.min(100, c.weakScore))
            return (
              <div
                key={c.id}
                className={`college-card ${isActive ? 'active' : ''}`}
                onClick={() => nav(`/college/${c.id}`)}
                onMouseEnter={() => setHoveredId(c.id)}
                onMouseLeave={() => setHoveredId(null)}
                title="点击进入学院雷达页"
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div className="college-title">{c.name}</div>
                  <div style={{ opacity: 0.9, fontWeight: 700 }}>{'>'}</div>
                </div>

                <div className="meta">
                  <div>年份：{c.latestYear || '-'}</div>
                  <div>
                    优秀指标：{c.strongDimensionName ?? '-'}（{c.strongScore?.toFixed?.(2) ?? c.strongScore}）
                  </div>
                  <div>
                    薄弱指标：{c.weakDimensionName ?? '-'}（{c.weakScore?.toFixed?.(2) ?? c.weakScore}）
                  </div>
                </div>

                <div className="bars">
                  <div className="bar-row">
                    <div style={{ opacity: 0.9 }}>优秀</div>
                    <div className="bar">
                      <span style={{ width: `${strongPct}%`, background: isActive ? '#22c55e' : '#1677ff' }} />
                    </div>
                  </div>
                  <div className="bar-row">
                    <div style={{ opacity: 0.9 }}>薄弱</div>
                    <div className="bar">
                      <span style={{ width: `${weakPct}%`, background: isActive ? '#f97316' : '#8c8c8c' }} />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
