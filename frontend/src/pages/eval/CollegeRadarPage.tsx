import ReactECharts from 'echarts-for-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, type CollegeRadarDto } from '../../api'

const YEAR_COLORS = [
  '#1677FF', '#FF4D4F', '#00B42A', '#FA8C16',
  '#722ED1', '#13C2C2', '#EB2F96', '#FADB14',
  '#52C41A', '#2F54EB', '#FA541C', '#A0D911',
]

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function CollegeRadarPage() {
  const nav = useNavigate()
  const { collegeId } = useParams()

  const [allRadars, setAllRadars] = useState<CollegeRadarDto[]>([])
  const [selectedYears, setSelectedYears] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!collegeId) return
    setError(null)
    setLoading(true)
    setAllRadars([])
    setSelectedYears([])

    api.getAllRadars(collegeId)
      .then((list) => {
        const sorted = [...list].sort((a, b) => a.year - b.year)
        setAllRadars(sorted)
        const latestYear = sorted[sorted.length - 1]?.year
        if (latestYear) setSelectedYears([latestYear])
      })
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [collegeId])

  const toggleYear = (y: number) => {
    setSelectedYears((prev) =>
      prev.includes(y) ? prev.filter((x) => x !== y) : [...prev, y].sort((a, b) => a - b)
    )
  }

  const availableYears = useMemo(
    () => allRadars.map((d) => d.year),
    [allRadars],
  )

  const visibleRadars = useMemo(
    () => allRadars.filter((d) => selectedYears.includes(d.year)),
    [allRadars, selectedYears],
  )

  const canRenderChart = visibleRadars.length > 0

  const option = useMemo(() => {
    if (!canRenderChart) return null

    const indicators =
      visibleRadars[0]?.scores?.map((s) => ({
        name: s.name,
        max: 100,
      })) ?? []

    const dimensionNames = visibleRadars[0]?.scores?.map((s) => s.name) ?? []

    const legendYears = visibleRadars.map((d) => `${d.year}`)

    const colorPalette: string[] = []
    const seriesList = visibleRadars.map((d, i) => {
      const colorIdx = availableYears.indexOf(d.year)
      const color = YEAR_COLORS[colorIdx >= 0 ? colorIdx % YEAR_COLORS.length : i % YEAR_COLORS.length]
      colorPalette.push(color)
      return {
        type: 'radar' as const,
        symbol: 'circle',
        symbolSize: 5,
        name: `${d.year}`,
        itemStyle: { color },
        lineStyle: { color, width: 2 },
        areaStyle: { color: hexToRgba(color, 0.18) },
        data: [
          {
            value: d.scores.map((s) => s.score),
            name: `${d.year}`,
          },
        ],
      }
    })

    return {
      color: colorPalette,
      tooltip: {
        trigger: 'item',
        formatter: (params: { name: string; value?: number[] }) => {
          if (!params.value || params.value.length === 0) return ''
          const lines = dimensionNames.map(
            (dim, idx) => `${dim}：${params.value![idx]}`
          )
          return `<b>${params.name}</b><br/>${lines.join('<br/>')}`
        },
      },
      legend: {
        data: legendYears,
        bottom: 5,
        textStyle: { color: '#334155', fontSize: 12 },
      },
      radar: {
        shape: 'polygon',
        radius: '65%',
        axisName: { color: '#334155', fontSize: 12 },
        splitLine: { lineStyle: { color: 'rgba(15, 23, 42, 0.12)' } },
        splitArea: { areaStyle: { color: ['rgba(22,119,255,0.06)', 'rgba(22,119,255,0.02)'] } },
        axisLine: { lineStyle: { color: 'rgba(15, 23, 42, 0.12)' } },
        indicator: indicators,
      },
      series: seriesList,
    }
  }, [canRenderChart, visibleRadars, availableYears])

  const collegeName = allRadars[0]?.collegeName ?? '加载中…'

  return (
    <div className="container">
      <div className="subbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => nav('/')}>← 学院发展评估首页</button>
          <button className="btn btn-primary" onClick={() => nav(`/college/${collegeId}/detail`)}>查看趋势</button>
        </div>
      </div>
      <div className="panel">
        <div className="page-title">{collegeName}</div>
        <div className="toolbar" style={{ paddingTop: 10, flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <div className="muted">点击六边形雷达图可跳转趋势页</div>
          <div className="muted">点击雷达图下方图示可单独查看对应年份数据</div>
        </div>

        {error ? <div style={{ padding: '0 16px 12px', color: '#ef4444' }}>{error}</div> : null}
        {loading ? <div style={{ padding: '0 16px 12px' }}>加载中…</div> : null}

        <div className="split">
          <div className="legend">
            <h3>选择年份</h3>
            {availableYears.map((y) => {
              const colorIdx = availableYears.indexOf(y)
              const color = YEAR_COLORS[colorIdx % YEAR_COLORS.length]
              const checked = selectedYears.includes(y)
              return (
                <label
                  key={y}
                  className="chip year-chip"
                  style={{ cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleYear(y)}
                    style={{ accentColor: color }}
                  />
                  <span className="dot" style={{ background: color }} />
                  <div>
                    <div style={{ fontWeight: 700 }}>{y} 年</div>
                  </div>
                </label>
              )
            })}
          </div>

          <div className="chart-wrap">
            {canRenderChart && option ? (
              <ReactECharts
                style={{ height: 420 }}
                option={option}
                onEvents={{
                  click: () => nav(`/college/${collegeId}/detail`),
                }}
              />
            ) : (
              <div
                style={{
                  height: 420,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'rgba(15,23,42,0.65)',
                  borderRadius: 16,
                  background: 'rgba(15,23,42,0.03)',
                }}
              >
                {error ? '加载失败' : '暂无数据'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
