import { registerMockHandler, apiGet } from './mock'

export type CollegeCardDto = {
  id: number
  code: string
  name: string
  primaryColor: string | null
  accentColor: string | null
  latestYear: number
  strongDimensionName: string | null
  strongScore: number
  weakDimensionName: string | null
  weakScore: number
}

export type DimensionScoreDto = {
  key: string
  name: string
  score: number
}

export type CollegeRadarDto = {
  collegeId: number
  collegeName: string
  year: number
  availableYears: number[]
  scores: DimensionScoreDto[]
}

export type TrendSeriesDto = {
  key: string
  name: string
  scores: number[]
}

export type CollegeTrendDto = {
  collegeId: number
  collegeName: string
  years: number[]
  series: TrendSeriesDto[]
}

export type ImportResultDto = {
  rows: number
  upsertedColleges: number
  upsertedScores: number
}

const DIMENSIONS: Array<{ key: string; name: string }> = [
  { key: 'talent', name: '人才培养' },
  { key: 'research', name: '科学研究和平台建设' },
  { key: 'faculty', name: '师资队伍建设' },
  { key: 'intl', name: '国际交流合作' },
  { key: 'party', name: '党建思想政治' },
  { key: 'discipline', name: '学科专业建设' },
]

type MockCollege = {
  id: number
  code: string
  name: string
  scores: Record<number, Record<string, number>>
  primaryColor?: string
  accentColor?: string
}

const MOCK_COLLEGES: MockCollege[] = [
  { id:  1, code: 'material',     name: '材料学院',   primaryColor: '#1677FF', accentColor: '#FF4D4F', scores: { 2021:{talent:65,research:60,faculty:55,intl:42,party:58,discipline:63}, 2022:{talent:70,research:64,faculty:60,intl:48,party:62,discipline:68}, 2023:{talent:76,research:70,faculty:66,intl:54,party:68,discipline:74} } },
  { id:  2, code: 'telecom',      name: '电信学院',   primaryColor: '#1677FF', accentColor: '#00B42A', scores: { 2021:{talent:58,research:60,faculty:55,intl:45,party:52,discipline:58}, 2022:{talent:65,research:68,faculty:60,intl:50,party:60,discipline:65}, 2023:{talent:75,research:72,faculty:68,intl:58,party:65,discipline:72} } },
  { id:  3, code: 'electrical',    name: '电气学院',   primaryColor: '#0958D9', accentColor: '#FA8C16', scores: { 2021:{talent:62,research:68,faculty:58,intl:48,party:54,discipline:60}, 2022:{talent:68,research:74,faculty:64,intl:54,party:60,discipline:66}, 2023:{talent:75,research:80,faculty:72,intl:62,party:66,discipline:74} } },
  { id:  4, code: 'chemical',     name: '化工学院',   primaryColor: '#13C2C2', accentColor: '#FF4D4F', scores: { 2021:{talent:55,research:58,faculty:52,intl:38,party:50,discipline:56}, 2022:{talent:62,research:65,faculty:58,intl:44,party:56,discipline:62}, 2023:{talent:70,research:72,faculty:65,intl:50,party:60,discipline:68} } },
  { id:  5, code: 'environment',  name: '环境学院',   primaryColor: '#00B42A', accentColor: '#1677FF', scores: { 2021:{talent:50,research:52,faculty:55,intl:48,party:56,discipline:52}, 2022:{talent:56,research:58,faculty:62,intl:55,party:62,discipline:58}, 2023:{talent:64,research:66,faculty:70,intl:62,party:68,discipline:66} } },
  { id:  6, code: 'aviation',     name: '航天学院',   primaryColor: '#1677FF', accentColor: '#FF4D4F', scores: { 2021:{talent:62,research:55,faculty:58,intl:40,party:50,discipline:60}, 2022:{talent:72,research:65,faculty:62,intl:48,party:58,discipline:70}, 2023:{talent:80,research:76,faculty:71,intl:55,party:64,discipline:78} } },
  { id:  7, code: 'transport',    name: '交通学院',   primaryColor: '#FA8C16', accentColor: '#1677FF', scores: { 2021:{talent:55,research:56,faculty:50,intl:42,party:54,discipline:57}, 2022:{talent:62,research:62,faculty:56,intl:48,party:60,discipline:64}, 2023:{talent:70,research:70,faculty:64,intl:56,party:66,discipline:72} } },
  { id:  8, code: 'basic',        name: '基础学部',   primaryColor: '#722ED1', accentColor: '#13C2C2', scores: { 2021:{talent:70,research:48,faculty:62,intl:52,party:68,discipline:55}, 2022:{talent:76,research:54,faculty:68,intl:58,party:74,discipline:62}, 2023:{talent:82,research:62,faculty:75,intl:65,party:80,discipline:68} } },
  { id:  9, code: 'architecture', name: '建筑学院',   primaryColor: '#D9363E', accentColor: '#0958D9', scores: { 2021:{talent:58,research:55,faculty:60,intl:44,party:52,discipline:62}, 2022:{talent:65,research:62,faculty:66,intl:50,party:58,discipline:68}, 2023:{talent:74,research:70,faculty:74,intl:58,party:65,discipline:76} } },
  { id: 10, code: 'mechatronics', name: '机电学院',   primaryColor: '#1677FF', accentColor: '#8C8C8C', scores: { 2021:{talent:60,research:62,faculty:58,intl:46,party:55,discipline:64}, 2022:{talent:66,research:68,faculty:64,intl:52,party:62,discipline:70}, 2023:{talent:75,research:76,faculty:72,intl:60,party:68,discipline:78} } },
  { id: 11, code: 'economics',    name: '经管学院',   primaryColor: '#FA8C16', accentColor: '#00B42A', scores: { 2021:{talent:64,research:50,faculty:56,intl:55,party:60,discipline:52}, 2022:{talent:70,research:56,faculty:62,intl:62,party:66,discipline:58}, 2023:{talent:78,research:64,faculty:70,intl:70,party:74,discipline:66} } },
  { id: 12, code: 'computing',    name: '计算学部',   primaryColor: '#0958D9', accentColor: '#13C2C2', scores: { 2021:{talent:68,research:72,faculty:65,intl:55,party:62,discipline:70}, 2022:{talent:74,research:78,faculty:72,intl:62,party:68,discipline:76}, 2023:{talent:82,research:85,faculty:80,intl:70,party:75,discipline:84} } },
  { id: 13, code: 'marxism',      name: '马院',       primaryColor: '#FF4D4F', accentColor: '#1677FF', scores: { 2021:{talent:72,research:40,faculty:55,intl:38,party:85,discipline:48}, 2022:{talent:76,research:44,faculty:60,intl:42,party:88,discipline:52}, 2023:{talent:82,research:50,faculty:66,intl:48,party:92,discipline:58} } },
  { id: 14, code: 'energy',       name: '能源学院',   primaryColor: '#1677FF', accentColor: '#8C8C8C', scores: { 2021:{talent:58,research:60,faculty:54,intl:44,party:56,discipline:62}, 2022:{talent:65,research:66,faculty:60,intl:50,party:62,discipline:68}, 2023:{talent:74,research:74,faculty:68,intl:58,party:68,discipline:75} } },
  { id: 15, code: 'humanities',   name: '人文学部',   primaryColor: '#9254DE', accentColor: '#FF7A00', scores: { 2021:{talent:62,research:44,faculty:58,intl:60,party:66,discipline:48}, 2022:{talent:68,research:50,faculty:64,intl:66,party:72,discipline:54}, 2023:{talent:75,research:58,faculty:72,intl:74,party:78,discipline:62} } },
  { id: 16, code: 'business',     name: '商学院',     primaryColor: '#FA8C16', accentColor: '#1677FF', scores: { 2021:{talent:60,research:48,faculty:54,intl:62,party:58,discipline:50}, 2022:{talent:66,research:54,faculty:60,intl:68,party:64,discipline:56}, 2023:{talent:74,research:62,faculty:68,intl:76,party:72,discipline:64} } },
  { id: 17, code: 'math',         name: '数学学院',   primaryColor: '#13C2C2', accentColor: '#722ED1', scores: { 2021:{talent:66,research:58,faculty:60,intl:48,party:52,discipline:56}, 2022:{talent:72,research:64,faculty:66,intl:54,party:58,discipline:62}, 2023:{talent:80,research:72,faculty:74,intl:62,party:66,discipline:70} } },
  { id: 18, code: 'life',         name: '生命学部',   primaryColor: '#00B42A', accentColor: '#1677FF', scores: { 2021:{talent:56,research:66,faculty:58,intl:50,party:54,discipline:60}, 2022:{talent:62,research:72,faculty:64,intl:56,party:60,discipline:66}, 2023:{talent:70,research:80,faculty:72,intl:64,party:66,discipline:74} } },
  { id: 19, code: 'civil',        name: '土木学院',   primaryColor: '#D9363E', accentColor: '#FA8C16', scores: { 2021:{talent:52,research:54,faculty:50,intl:36,party:50,discipline:55}, 2022:{talent:58,research:60,faculty:56,intl:42,party:56,discipline:62}, 2023:{talent:66,research:68,faculty:64,intl:50,party:62,discipline:70} } },
  { id: 20, code: 'future-eng',   name: '未来工学院', primaryColor: '#722ED1', accentColor: '#13C2C2', scores: { 2021:{talent:70,research:68,faculty:65,intl:56,party:64,discipline:72}, 2022:{talent:76,research:74,faculty:72,intl:62,party:70,discipline:78}, 2023:{talent:84,research:82,faculty:80,intl:70,party:78,discipline:85} } },
  { id: 21, code: 'future',       name: '未来学院',   primaryColor: '#1677FF', accentColor: '#9254DE', scores: { 2021:{talent:72,research:65,faculty:68,intl:62,party:66,discipline:70}, 2022:{talent:78,research:72,faculty:74,intl:68,party:72,discipline:76}, 2023:{talent:86,research:80,faculty:82,intl:76,party:80,discipline:84} } },
  { id: 22, code: 'physics',      name: '物理学院',   primaryColor: '#0958D9', accentColor: '#FF4D4F', scores: { 2021:{talent:64,research:62,faculty:60,intl:46,party:52,discipline:58}, 2022:{talent:70,research:68,faculty:66,intl:52,party:58,discipline:64}, 2023:{talent:78,research:76,faculty:74,intl:60,party:66,discipline:72} } },
  { id: 23, code: 'instrument',   name: '仪器学院',   primaryColor: '#13C2C2', accentColor: '#FA8C16', scores: { 2021:{talent:58,research:64,faculty:56,intl:42,party:55,discipline:62}, 2022:{talent:64,research:70,faculty:62,intl:48,party:62,discipline:68}, 2023:{talent:72,research:78,faculty:70,intl:56,party:68,discipline:76} } },
]

function clamp01to100(n: number) {
  if (Number.isNaN(n) || !Number.isFinite(n)) return 0
  return Math.max(0, Math.min(100, n))
}

function getLatestYear(c: MockCollege) {
  const years = Object.keys(c.scores).map((y) => Number(y)).filter((y) => Number.isFinite(y)).sort((a, b) => a - b)
  return years.length ? years[years.length - 1] : 0
}

function buildCardDto(c: MockCollege): CollegeCardDto {
  const latestYear = getLatestYear(c)
  const scoreByDim = c.scores[latestYear] ?? {}
  const dimScores = DIMENSIONS.map((d) => ({ ...d, score: clamp01to100(scoreByDim[d.key] ?? 0) }))
  const sorted = [...dimScores].sort((a, b) => b.score - a.score)
  const strong = sorted[0]
  const weak = sorted[sorted.length - 1]
  return { id: c.id, code: c.code, name: c.name, primaryColor: c.primaryColor ?? null, accentColor: c.accentColor ?? null, latestYear, strongDimensionName: strong?.name ?? null, strongScore: strong?.score ?? 0, weakDimensionName: weak?.name ?? null, weakScore: weak?.score ?? 0 }
}

function buildRadarDto(collegeId: number, year?: number): CollegeRadarDto {
  const c = MOCK_COLLEGES.find((x) => x.id === collegeId)
  if (!c) throw new Error('学院不存在（mock）')
  const years = Object.keys(c.scores).map((y) => Number(y)).filter((y) => Number.isFinite(y)).sort((a, b) => a - b)
  const y = year && c.scores[year] ? year : years[years.length - 1]
  const scoreByDim = c.scores[y] ?? {}
  return { collegeId: c.id, collegeName: c.name, year: y, availableYears: years, scores: DIMENSIONS.map((d) => ({ key: d.key, name: d.name, score: clamp01to100(scoreByDim[d.key] ?? 0) })) }
}

function buildAllRadarsDto(collegeId: number): CollegeRadarDto[] {
  const c = MOCK_COLLEGES.find((x) => x.id === collegeId)
  if (!c) throw new Error('学院不存在（mock）')
  const years = Object.keys(c.scores).map((y) => Number(y)).filter((y) => Number.isFinite(y)).sort((a, b) => a - b)
  return years.map((y) => {
    const scoreByDim = c.scores[y] ?? {}
    return { collegeId: c.id, collegeName: c.name, year: y, availableYears: years, scores: DIMENSIONS.map((d) => ({ key: d.key, name: d.name, score: clamp01to100(scoreByDim[d.key] ?? 0) })) }
  })
}

function buildTrendDto(collegeId: number): CollegeTrendDto {
  const c = MOCK_COLLEGES.find((x) => x.id === collegeId)
  if (!c) throw new Error('学院不存在（mock）')
  const years = Object.keys(c.scores).map((y) => Number(y)).filter((y) => Number.isFinite(y)).sort((a, b) => a - b)
  return { collegeId: c.id, collegeName: c.name, years, series: DIMENSIONS.map((d) => ({ key: d.key, name: d.name, scores: years.map((y) => clamp01to100(c.scores[y]?.[d.key] ?? 0)) })) }
}

registerMockHandler((pathname, params) => {
  if (pathname === '/api/colleges') {
    const q = (params.get('search') ?? '').trim().toLowerCase()
    return MOCK_COLLEGES.filter((c) => {
      if (!q) return true
      return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    }).map(buildCardDto)
  }
  const radarMatch = pathname.match(/^\/api\/colleges\/(\d+)\/radar$/)
  if (radarMatch) {
    const id = Number(radarMatch[1])
    const yearParam = params.get('year')
    return buildRadarDto(id, yearParam ? Number(yearParam) : undefined)
  }
  const allRadarsMatch = pathname.match(/^\/api\/colleges\/(\d+)\/all-radars$/)
  if (allRadarsMatch) return buildAllRadarsDto(Number(allRadarsMatch[1]))
  const trendMatch = pathname.match(/^\/api\/colleges\/(\d+)\/trend$/)
  if (trendMatch) return buildTrendDto(Number(trendMatch[1]))
  return null
})

import { authToken, API_BASE, USE_MOCK } from './mock'

export const evalApi = {
  listColleges: (search?: string) =>
    apiGet<CollegeCardDto[]>(`/api/colleges${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getRadar: (collegeId: string, year?: number) =>
    apiGet<CollegeRadarDto>(`/api/colleges/${collegeId}/radar${year ? `?year=${year}` : ''}`),
  getAllRadars: (collegeId: string) =>
    apiGet<CollegeRadarDto[]>(`/api/colleges/${collegeId}/all-radars`),
  getTrend: (collegeId: string) =>
    apiGet<CollegeTrendDto>(`/api/colleges/${collegeId}/trend`),
  importExcel: async (file: File): Promise<ImportResultDto> => {
    if (USE_MOCK) return { rows: 0, upsertedColleges: 0, upsertedScores: 0 }
    const fd = new FormData()
    fd.append('file', file)
    const headers: Record<string, string> = {}
    const token = authToken.get()
    if (token) headers['Authorization'] = `Bearer ${token}`
    const res = await fetch(`${API_BASE}/api/import/excel`, { method: 'POST', body: fd, credentials: 'include', headers })
    if (!res.ok) throw new Error(await res.text())
    return (await res.json()) as ImportResultDto
  },
}
