import ReactECharts from 'echarts-for-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, type CollegeTrendDto } from '../../api'

export function CollegeDetailPage() {
  const nav = useNavigate()
  const { collegeId } = useParams()
  const [data, setData] = useState<CollegeTrendDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      if (!collegeId) return
      setError(null)
      try {
        const d = await api.getTrend(collegeId)
        setData(d)
      } catch (e) {
        setError((e as Error).message)
      }
    }
    void load()
  }, [collegeId])

  return (
    <div className="container">
      <div className="subbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => nav('/')}>← 返回首页</button>
          <button className="btn btn-primary" onClick={() => nav(`/college/${collegeId}`)}>返回雷达</button>
        </div>
      </div>
      <div className="panel">
        <div className="page-title" style={{ paddingBottom: 6 }}>{data?.collegeName ?? '加载中…'}</div>
        {error ? <div style={{ padding: '0 16px 12px', color: '#ef4444' }}>{error}</div> : null}

        <div className="trend-grid" style={{ paddingTop: 14 }}>
          {(data?.series ?? []).map((s, idx) => {
            const years = data?.years ?? []
            const option = {
              grid: { left: 36, right: 18, top: 42, bottom: 28 },
              tooltip: { trigger: 'axis' },
              xAxis: {
                type: 'category',
                data: years,
                axisLabel: { color: 'rgba(15,23,42,0.65)' },
                axisLine: { lineStyle: { color: 'rgba(15,23,42,0.12)' } },
              },
              yAxis: {
                type: 'value',
                min: 0,
                max: 100,
                axisLabel: { color: 'rgba(15,23,42,0.65)' },
                splitLine: { lineStyle: { color: 'rgba(15,23,42,0.08)' } },
              },
              series: [
                {
                  type: 'line',
                  data: s.scores,
                  smooth: true,
                  symbol: 'circle',
                  symbolSize: 6,
                  lineStyle: { width: 2 },
                  areaStyle: { opacity: 0.12 },
                },
              ],
            }
            const bg = ['rgba(22,119,255,0.10)', 'rgba(255,77,79,0.10)', 'rgba(0,180,42,0.10)'][idx % 3]
            const latestYear = years.length ? years[years.length - 1] : undefined
            return (
              <div key={s.key} className="college-card" style={{ cursor: 'default', background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontWeight: 900, fontSize: 14 }}>{s.name}</div>
                  <div className="muted">#{latestYear ?? '-'}</div>
                </div>
                <div style={{ marginTop: 10, borderRadius: 12, background: bg }}>
                  <ReactECharts style={{ height: 220 }} option={option} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
