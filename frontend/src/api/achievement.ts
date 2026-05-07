import { registerMockHandler, apiGet } from './mock'

export type AchievementApplicationDto = {
  id: number
  title: string
  source: string
  category: string
  description: string
  appliedUnit: string
  effect: string
  year: number
}

const MOCK_ACHIEVEMENTS: AchievementApplicationDto[] = [
  { id: 1,  title: '校内经费审批流程优化经验', source: '巡视整改', category: '制度优化', description: '将巡视发现的经费审批不规范问题整改经验提炼成标准化流程，推广至全校各部门', appliedUnit: '财务处', effect: '审批时间缩短 40%，合规率提升至 99%', year: 2024 },
  { id: 2,  title: '实验室安全管理体系', source: '巡视整改', category: '安全管理', description: '总结实验室安全专项检查整改成果，建立覆盖全校的实验室安全管理手册和培训体系', appliedUnit: '资产与实验室管理处', effect: '隐患排查效率提升 60%，安全事故零发生', year: 2024 },
  { id: 3,  title: '青年教师周转房调配方案', source: '巡视整改', category: '民生保障', description: '将巡视推动的青年教师住房保障经验推广至全校周转房管理', appliedUnit: '后勤管理处', effect: '周转房利用率从 65% 提升至 92%', year: 2024 },
  { id: 4,  title: '线上科研经费审批平台', source: '巡视整改', category: '信息化建设', description: '巡视推动的科研经费审批系统建设经验推广至教务、人事等系统', appliedUnit: '信息化建设中心', effect: '全校行政审批效率整体提升 35%', year: 2025 },
  { id: 5,  title: '教职工绩效考核新体系', source: '巡视整改', category: '制度优化', description: '将巡视中修订的绩效考核方案推广为全校通用教职工考评模板', appliedUnit: '人事处', effect: '考核结果满意度提升 28 个百分点', year: 2025 },
  { id: 6,  title: '宿舍修缮工程标准化流程', source: '巡视整改', category: '工程管理', description: '基于巡视推动的宿舍修缮经验，制定基建类项目标准化实施流程', appliedUnit: '基建处', effect: '工程工期平均缩短 20%，成本节约 15%', year: 2025 },
  { id: 7,  title: '高层次人才引进新办法', source: '巡视整改', category: '人才引进', description: '巡视推动的高层次人才引进新办法推广为全校人才引进工作范式', appliedUnit: '人才工作办公室', effect: '年度引才数量增长 45%', year: 2025 },
  { id: 8,  title: '校园交通组织优化方案', source: '校区巡查', category: '交通治理', description: '基于校区巡查发现的交通问题，编制校园交通综合优化方案并全校推广', appliedUnit: '保卫处', effect: '高峰时段拥堵指数下降 40%', year: 2025 },
  { id: 9,  title: '智慧食堂管理系统', source: '校区巡查', category: '信息化建设', description: '巡查推动的食堂食品安全整改成果转化为智慧食堂管理平台', appliedUnit: '后勤服务集团', effect: '师生就餐满意度从 72% 提升至 89%', year: 2025 },
  { id: 10, title: '校园安全巡查联动机制', source: '校区巡查', category: '安全管理', description: '总结多校区巡查联动经验，建立常态化的安全巡查-整改-验收闭环机制', appliedUnit: '保卫处', effect: '安全隐患整改周期从 30 天缩短至 7 天', year: 2026 },
  { id: 11, title: '实验室危化品全流程管理', source: '校区巡查', category: '安全管理', description: '巡查中发现的危化品管理问题整改成果形成全校统一管理规范', appliedUnit: '资产与实验室管理处', effect: '危化品管理达标率 100%', year: 2026 },
  { id: 12, title: '多校区校园设施统一报修平台', source: '校区巡查', category: '信息化建设', description: '综合多次巡查中发现的设施维修问题，上线多校区统一报修管理系统', appliedUnit: '后勤管理处', effect: '维修响应时间从 48 小时缩短至 4 小时', year: 2026 },
]

registerMockHandler((pathname, params) => {
  if (pathname === '/api/achievement/list') {
    const q = (params.get('search') ?? '').trim().toLowerCase()
    return MOCK_ACHIEVEMENTS.filter((r) => {
      if (!q) return true
      return r.title.toLowerCase().includes(q)
        || r.source.toLowerCase().includes(q)
        || r.category.toLowerCase().includes(q)
        || r.description.toLowerCase().includes(q)
        || r.appliedUnit.toLowerCase().includes(q)
    })
  }
  return null
})

export const achievementApi = {
  listAchievements: (search?: string) =>
    apiGet<AchievementApplicationDto[]>('/api/achievement/list' + (search ? `?search=${encodeURIComponent(search)}` : '')),
}
