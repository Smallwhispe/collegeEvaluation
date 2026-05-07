import { useEffect, useState, useCallback } from 'react'
import { api, type CampusInspectionDto } from '../../api'

type StatusFilter = '全部' | '已整改' | '未整改'
const STATUS_OPTIONS: StatusFilter[] = ['全部', '已整改', '未整改']
const PAGE_SIZES = [5, 10, 15, 20]

export function InspectionPage() {
  const [items, setItems] = useState<CampusInspectionDto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('全部')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [detail, setDetail] = useState<CampusInspectionDto | null>(null)

  const load = useCallback(async (q?: string, status?: string) => {
    setLoading(true)
    setError(null)
    try {
      let data = await api.listInspections(q)
      if (status && status !== '全部') {
        data = data.filter((r) => r.status === status)
      }
      setItems(data)
      setPage(1)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void load() }, [load])

  const doSearch = () => void load(search, statusFilter)
  const doReset = () => { setSearch(''); setStatusFilter('全部'); void load('', '全部') }

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paged = items.slice((safePage - 1) * pageSize, safePage * pageSize)

  const goPage = (p: number) => { if (p >= 1 && p <= totalPages) setPage(p) }
  const handlePageSizeChange = (size: number) => { setPageSize(size); setPage(1) }

  const statusBadge = (status: string): React.CSSProperties => ({
    display: 'inline-block',
    padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
    color: '#fff', background: status === '已整改' ? '#22c55e' : '#ef4444',
  })

  return (
    <>
      <div className="container">
        <div className="panel">
          <div className="toolbar">
            <div className="search">
              <input className="input" placeholder="搜索校区 / 巡查内容 / 发现情况 / 检查人 / 状态" value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') doSearch() }}
              />
              <button className="btn btn-primary" onClick={doSearch} disabled={loading}>搜 索</button>
              <button className="btn" onClick={doReset} disabled={loading}>重 置</button>
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="input" style={{ width: 100, height: 32, flexShrink: 0, fontSize: 13 }}>
              {STATUS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <div className="muted" style={{ flexShrink: 0 }}>共 {items.length} 条记录</div>
          </div>
          {error ? <div style={{ padding: '0 16px 8px', color: '#ef4444' }}>{error}</div> : null}
          {loading ? <div style={{ padding: '0 16px 8px' }}>加载中…</div> : null}

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, tableLayout: 'fixed' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #e2e8f0' }}>
                <th style={thStyle(80)}>校区</th>
                <th style={thStyle(90)}>检查日期</th>
                <th style={thStyle(130)}>检查内容</th>
                <th style={thStyle(160)}>发现情况</th>
                <th style={thStyle(150)}>整改情况</th>
                <th style={thStyle(64, true)}>状态</th>
                <th style={thStyle(52, true)}>检查人</th>
                <th style={thStyle(52, true)}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 && !loading && (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>暂无数据</td></tr>
              )}
              {paged.map((item, idx) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fff' : '#fafbfc' }}>
                  <td style={tdStyle}><div style={ellipsisStyle}>{item.campus}</div></td>
                  <td style={tdStyle}><div style={ellipsisStyle}>{item.inspectDate}</div></td>
                  <td style={tdStyle}><div style={ellipsisStyle} title={item.items}>{item.items}</div></td>
                  <td style={tdStyle}><div style={ellipsisStyle} title={item.findings}>{item.findings}</div></td>
                  <td style={tdStyle}><div style={ellipsisStyle} title={item.rectification}>{item.rectification}</div></td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}><span style={statusBadge(item.status)}>{item.status}</span></td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}><div style={ellipsisStyle}>{item.inspector}</div></td>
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
      </div>

      {detail && (
        <div style={overlayStyle} onClick={() => setDetail(null)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>巡查详情</span>
              <button style={{ background: 'none', border: 'none', fontSize: 20, color: '#94a3b8', cursor: 'pointer', lineHeight: 1 }}
                onClick={() => setDetail(null)}>✕</button>
            </div>
            <div style={modalBodyStyle}>
              <DetailField label="校区" value={detail.campus} />
              <DetailField label="检查日期" value={detail.inspectDate} />
              <DetailField label="检查内容" value={detail.items} />
              <DetailField label="发现情况" value={detail.findings} />
              <DetailField label="整改情况" value={detail.rectification} />
              <DetailField label="检查人" value={detail.inspector} />
              <div style={fieldStyle}>
                <div style={labelStyle}>状态</div>
                <div style={valueStyle}><span style={statusBadge(detail.status)}>{detail.status}</span></div>
              </div>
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
  return (
    <div style={fieldStyle}>
      <div style={labelStyle}>{label}</div>
      <div style={valueStyle}>{value}</div>
    </div>
  )
}

function thStyle(w: number, center?: boolean): React.CSSProperties {
  return { width: w, textAlign: center ? 'center' : 'left', padding: '10px 8px', fontSize: 13, fontWeight: 600, color: '#475569', whiteSpace: 'nowrap' }
}

const tdStyle: React.CSSProperties = { padding: '0 8px', height: 44, verticalAlign: 'middle' }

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
