import { useEffect, useState, useCallback, useMemo } from 'react'
import { api, type RectificationIssueDto, type RectificationRateDto } from '../../api'
import ReactECharts from 'echarts-for-react'

const STATUS_OPTIONS = ['全部', '已整改', '未整改'] as const
const PAGE_SIZES = [5, 10, 15, 20]

export function RectificationPage() {
  const [issues, setIssues] = useState<RectificationIssueDto[]>([])
  const [rates, setRates] = useState<RectificationRateDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('全部')
  const [collegeFilter, setCollegeFilter] = useState<string>('全部')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [detail, setDetail] = useState<RectificationIssueDto | null>(null)

  const load = useCallback(async (q?: string, status?: string) => {
    setLoading(true)
    setError(null)
    try {
      let issueData = await api.listRectificationIssues(q)
      if (status && status !== '全部') {
        issueData = issueData.filter((r) => r.status === status)
      }
      const rateData = await api.getRectificationRates()
      setIssues(issueData)
      setRates(rateData)
      setPage(1)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const doSearch = () => void load(search, statusFilter)
  const doReset = () => {
    setSearch('')
    setStatusFilter('全部')
    setCollegeFilter('全部')
    void load('', '全部')
  }

  const collegeList = useMemo(() => {
    const set = new Set(issues.map((r) => r.college).filter(Boolean))
    return ['全部', ...[...set].sort()]
  }, [issues])

  const filteredIssues = useMemo(() => {
    return collegeFilter === '全部' ? issues : issues.filter((r) => r.college === collegeFilter)
  }, [issues, collegeFilter])

  useEffect(() => { setPage(1) }, [collegeFilter])

  const totalPages = Math.max(1, Math.ceil(filteredIssues.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paged = filteredIssues.slice((safePage - 1) * pageSize, safePage * pageSize)

  const goPage = (p: number) => { if (p >= 1 && p <= totalPages) setPage(p) }
  const handlePageSizeChange = (size: number) => { setPageSize(size); setPage(1) }

  const statusBadge = (status: string): React.CSSProperties => ({
    display: 'inline-block', padding: '2px 10px', borderRadius: 999,
    fontSize: 12, fontWeight: 600, color: '#fff',
    background: status === '已整改' ? '#22c55e' : '#ef4444',
  })

  const rectifiedCount = issues.filter((r) => r.status === '已整改').length
  const unrectifiedCount = issues.length - rectifiedCount

  const pieOption = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} 条 ({d}%)' },
    legend: { bottom: 0, data: ['已整改', '未整改'] },
    series: [{
      name: '整改状态', type: 'pie', radius: ['45%', '70%'], center: ['50%', '48%'],
      label: { formatter: '{b}\n{c} 条', fontSize: 12 },
      data: [
        { value: rectifiedCount, name: '已整改', itemStyle: { color: '#22c55e' } },
        { value: unrectifiedCount, name: '未整改', itemStyle: { color: '#ef4444' } },
      ],
    }],
  }

  const collegeChartData = useMemo(() => {
    const map = new Map<string, { total: number; rectified: number }>()
    for (const r of issues) {
      const c = r.college || '未知'
      const v = map.get(c) ?? { total: 0, rectified: 0 }
      v.total++
      if (r.status === '已整改') v.rectified++
      map.set(c, v)
    }
    const sorted = [...map.entries()].sort(([, a], [, b]) => b.total - a.total)
    return {
      colleges: sorted.map(([c]) => c),
      rectified: sorted.map(([, v]) => v.rectified),
      unrectified: sorted.map(([, v]) => v.total - v.rectified),
    }
  }, [issues])

  const barOption = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['已整改', '未整改'], top: 0, right: 0, itemWidth: 12, itemHeight: 12, textStyle: { fontSize: 11 } },
    grid: { left: 40, right: 20, top: 28, bottom: 48 },
    xAxis: {
      type: 'category', data: collegeChartData.colleges,
      axisLabel: { rotate: 30, fontSize: 10, interval: 0 },
    },
    yAxis: { type: 'value', name: '问题数', minInterval: 1 },
    series: [
      {
        name: '已整改', type: 'bar', stack: 'total',
        data: collegeChartData.rectified, itemStyle: { color: '#22c55e' }, barMaxWidth: 40,
        label: { show: true, fontSize: 10, formatter: (p: { value: number }) => p.value > 0 ? p.value : '' },
      },
      {
        name: '未整改', type: 'bar', stack: 'total',
        data: collegeChartData.unrectified, itemStyle: { color: '#ef4444' }, barMaxWidth: 40,
        label: { show: true, fontSize: 10, formatter: (p: { value: number }) => p.value > 0 ? p.value : '' },
      },
    ],
  }

  const lineOption = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: { name: string; value: number }[]) => {
        const p = params[0]
        return `${p.name}年<br/>整改率：${p.value}%`
      },
    },
    grid: { left: 44, right: 24, top: 24, bottom: 28 },
    xAxis: {
      type: 'category', name: '年份',
      data: rates.map((r) => r.year),
      axisLabel: { formatter: '{value}年', fontSize: 11 },
      nameTextStyle: { fontSize: 11 },
    },
    yAxis: {
      type: 'value', name: '整改率（%）', min: 0, max: 100,
      axisLabel: { formatter: '{value}%', fontSize: 11 },
      nameTextStyle: { fontSize: 11 },
    },
    series: [{
      name: '整改率', type: 'line', data: rates.map((r) => r.rate),
      smooth: true, symbol: 'circle', symbolSize: 8,
      lineStyle: { color: '#1677ff', width: 3 }, itemStyle: { color: '#1677ff' },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [{ offset: 0, color: 'rgba(22,119,255,0.25)' }, { offset: 1, color: 'rgba(22,119,255,0.02)' }] } },
      label: { show: true, formatter: '{c}%', fontSize: 12, fontWeight: 600, color: '#334155' },
    }],
  }

  return (
    <>
      <div className="container">
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div className="panel" style={{ flex: 7, overflow: 'auto' }}>
            {error ? <div style={{ padding: '8px 16px 0', color: '#ef4444' }}>{error}</div> : null}
            {loading ? <div style={{ padding: '8px 16px 0' }}>加载中…</div> : null}

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={thStyle(90)}>问题编号</th>
                  <th style={thStyle(72)}>学院</th>
                  <th style={thStyle(150)}>反馈问题</th>
                  <th style={thStyle(140)}>举措</th>
                  <th style={thStyle(120)}>进展</th>
                  <th style={thStyle(120)}>成果</th>
                  <th style={thStyle(60, true)}>状态</th>
                  <th style={thStyle(52, true)}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 && !loading && (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>暂无数据</td></tr>
                )}
                {paged.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fafbfc' }}>
                    <td style={tdStyle}><div style={ellipsisStyle}>{item.issueNo}</div></td>
                    <td style={tdStyle}><div style={ellipsisStyle}>{item.college || '-'}</div></td>
                    <td style={tdStyle}><div style={ellipsisStyle} title={item.feedback}>{item.feedback}</div></td>
                    <td style={tdStyle}><div style={ellipsisStyle} title={item.measures}>{item.measures}</div></td>
                    <td style={tdStyle}><div style={ellipsisStyle} title={item.progress}>{item.progress || '-'}</div></td>
                    <td style={tdStyle}><div style={ellipsisStyle} title={item.results}>{item.results || '-'}</div></td>
                    <td style={{ ...tdStyle, textAlign: 'center' }}><span style={statusBadge(item.status)}>{item.status}</span></td>
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <button style={detailBtnStyle} onClick={() => setDetail(item)}>详情</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={paginationBarStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="muted">每页</span>
                <select value={pageSize} onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                  className="input" style={{ width: 64, height: 30, fontSize: 13, padding: '0 6px' }}>
                  {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <span className="muted">条</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button className="btn" style={pageBtnStyle} onClick={() => goPage(1)} disabled={safePage === 1}>{'<<'}</button>
                <button className="btn" style={pageBtnStyle} onClick={() => goPage(safePage - 1)} disabled={safePage === 1}>{'<'}</button>
                <span className="muted" style={{ padding: '0 4px' }}>{safePage} / {totalPages}</span>
                <button className="btn" style={pageBtnStyle} onClick={() => goPage(safePage + 1)} disabled={safePage === totalPages}>{'>'}</button>
                <button className="btn" style={pageBtnStyle} onClick={() => goPage(totalPages)} disabled={safePage === totalPages}>{'>>'}</button>
              </div>
            </div>
          </div>

          <div style={{ flex: 3, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="panel">
              <div style={{ padding: '14px 16px 12px', fontSize: 15, fontWeight: 700, color: '#334155' }}>搜索筛选</div>
              <div style={{ padding: '0 16px 6px', display: 'flex', gap: 8 }}>
                <input className="input" style={{ flex: 1 }} placeholder="问题编号 / 学院 / 反馈问题 / 状态"
                  value={search} onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') doSearch() }} />
              </div>
              <div style={{ padding: '0 16px 6px', display: 'flex', gap: 8, alignItems: 'center' }}>
                <div className="muted">状态：</div>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                  className="input" style={{ flex: 1, height: 32, fontSize: 13 }}>
                  {STATUS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div style={{ padding: '0 16px 10px', display: 'flex', gap: 8, alignItems: 'center' }}>
                <div className="muted">学院：</div>
                <select value={collegeFilter} onChange={(e) => setCollegeFilter(e.target.value)}
                  className="input" style={{ flex: 1, height: 32, fontSize: 13 }}>
                  {collegeList.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div style={{ padding: '0 16px 14px', display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" onClick={doSearch} disabled={loading}>搜 索</button>
                <button className="btn" onClick={doReset} disabled={loading}>重 置</button>
              </div>
              <div className="muted" style={{ padding: '0 16px 14px' }}>共 {filteredIssues.length} 条记录</div>
            </div>

            <div className="panel">
              <div style={{ padding: '14px 16px 0', fontSize: 15, fontWeight: 700, color: '#334155' }}>年度整改率</div>
              {rates.length > 0 ? (
                <div className="chart-wrap"><ReactECharts option={lineOption} style={{ height: 240, width: '100%' }} /></div>
              ) : (
                <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>暂无统计数据</div>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14, marginTop: 14 }}>
          <div className="panel" style={{ flex: 1 }}>
            <div style={{ padding: '14px 16px 0', fontSize: 15, fontWeight: 700, color: '#334155' }}>整改状态分布</div>
            <div className="chart-wrap"><ReactECharts option={pieOption} style={{ height: 300, width: '100%' }} /></div>
          </div>
          <div className="panel" style={{ flex: 2 }}>
            <div style={{ padding: '14px 16px 0', fontSize: 15, fontWeight: 700, color: '#334155' }}>各学院整改情况</div>
            {collegeChartData.colleges.length > 0 ? (
              <div className="chart-wrap"><ReactECharts option={barOption} style={{ height: 300, width: '100%' }} /></div>
            ) : (
              <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>暂无数据</div>
            )}
          </div>
        </div>
      </div>

      {detail && (
        <div style={overlayStyle} onClick={() => setDetail(null)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>问题详情</span>
              <button style={{ background: 'none', border: 'none', fontSize: 20, color: '#94a3b8', cursor: 'pointer', lineHeight: 1 }}
                onClick={() => setDetail(null)}>✕</button>
            </div>
            <div style={modalBodyStyle}>
              <DetailField label="问题编号" value={detail.issueNo} />
              <DetailField label="学院" value={detail.college || '-'} />
              <DetailField label="反馈问题" value={detail.feedback} />
              <DetailField label="举措" value={detail.measures} />
              <DetailField label="进展" value={detail.progress || '-'} />
              <DetailField label="成果" value={detail.results || '-'} />
              <div style={fieldStyle}><div style={labelStyle}>状态</div>
                <div style={valueStyle}><span style={statusBadge(detail.status)}>{detail.status}</span></div>
              </div>
              <DetailField label="年份" value={String(detail.year)} />
            </div>
            <div style={{ padding: '0 24px 18px', textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={() => setDetail(null)}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return <div style={fieldStyle}><div style={labelStyle}>{label}</div><div style={valueStyle}>{value}</div></div>
}

function thStyle(w: number, center?: boolean): React.CSSProperties {
  return { width: w, textAlign: center ? 'center' : 'left', padding: '10px 6px', fontSize: 13, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }
}

const tdStyle: React.CSSProperties = { padding: '0 6px', height: 44, verticalAlign: 'middle' }

const ellipsisStyle: React.CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#334155' }

const detailBtnStyle: React.CSSProperties = { border: 'none', background: 'transparent', color: '#1677ff', cursor: 'pointer', fontSize: 13, fontWeight: 500, padding: 0 }

const paginationBarStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderTop: '1px solid #f1f5f9' }

const pageBtnStyle: React.CSSProperties = { width: 30, height: 30, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }

const overlayStyle: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }

const modalStyle: React.CSSProperties = { background: '#fff', borderRadius: 14, boxShadow: '0 20px 60px rgba(15,23,42,0.2)', width: 560, maxHeight: '80vh', display: 'flex', flexDirection: 'column' }

const modalHeaderStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px 14px', borderBottom: '1px solid #f1f5f9' }

const modalBodyStyle: React.CSSProperties = { padding: '16px 24px', overflowY: 'auto', flex: 1 }

const fieldStyle: React.CSSProperties = { marginBottom: 14 }

const labelStyle: React.CSSProperties = { fontSize: 12, color: '#64748b', fontWeight: 600, marginBottom: 4 }

const valueStyle: React.CSSProperties = { fontSize: 14, color: '#1e293b', lineHeight: 1.6, wordBreak: 'break-word' }
