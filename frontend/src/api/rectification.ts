import { registerMockHandler, apiGet } from './mock'

export type RectificationIssueDto = {
  id: number
  issueNo: string
  college: string
  feedback: string
  measures: string
  progress: string
  results: string
  status: string
  year: number
}

export type RectificationRateDto = {
  year: number
  total: number
  rectified: number
  rate: number
}

const MOCK_RECTIFICATION_ISSUES: RectificationIssueDto[] = [
  { id: 1,  issueNo: 'ZG-2024-001', college: '材料学院', feedback: '部分学院经费使用审批流程不规范', measures: '修订经费审批制度，增设二级审核节点', progress: '制度修订完成，二级审核流程已上线试运行', results: '已完成制度修订并上线运行', status: '已整改', year: 2024 },
  { id: 2,  issueNo: 'ZG-2024-002', college: '化工学院', feedback: '实验室安全管理存在薄弱环节', measures: '开展实验室安全专项检查，建立定期巡查机制', progress: '完成首轮 23 个实验室检查，建立月度巡查台账', results: '完成首轮检查，整改隐患 12 处', status: '已整改', year: 2024 },
  { id: 3,  issueNo: 'ZG-2024-003', college: '航天学院', feedback: '青年教师住房保障不足', measures: '协调校内周转房资源，制定青年教师住房补贴方案', progress: '已摸清校内闲置周转房 45 套，补贴方案初步拟定', results: '已为 15 位青年教师解决周转房', status: '已整改', year: 2024 },
  { id: 4,  issueNo: 'ZG-2024-004', college: '土木学院', feedback: '工程项目招标流程需进一步透明化', measures: '建立招标信息公示平台，引入第三方监督', progress: '公示平台已完成技术选型，第三方监督合同已签订', results: '平台开发中，预计年底上线', status: '未整改', year: 2024 },
  { id: 5,  issueNo: 'ZG-2024-005', college: '人文学部', feedback: '部分课程思政元素融入不够深入', measures: '组织教师参加思政教学培训，修订课程大纲', progress: '已组织 3 期培训覆盖 120 名教师，课程大纲修订进行中', results: '已完成 80% 课程大纲修订', status: '未整改', year: 2024 },
  { id: 6,  issueNo: 'ZG-2025-001', college: '电信学院', feedback: '科研项目经费使用审批效率偏低', measures: '简化审批流程，推行线上审批系统', progress: '线上审批系统已部署完成，进入试运行阶段', results: '线上系统已上线，审批时间缩短 50%', status: '已整改', year: 2025 },
  { id: 7,  issueNo: 'ZG-2025-002', college: '马院', feedback: '教职工绩效考核体系不够科学', measures: '调研兄弟高校经验，制定新考核指标方案', progress: '已完成 5 所高校调研，新方案进入征求意见阶段', results: '新方案已通过教代会审议', status: '已整改', year: 2025 },
  { id: 8,  issueNo: 'ZG-2025-003', college: '能源学院', feedback: '学生宿舍生活设施老化严重', measures: '分批次启动宿舍修缮工程，更新空调和热水系统', progress: '一期 8 栋宿舍楼完工，二期 6 栋正在施工', results: '一期工程已完工，二期施工中', status: '未整改', year: 2025 },
  { id: 9,  issueNo: 'ZG-2025-004', college: '计算学部', feedback: '校园网络基础设施需升级', measures: '制定网络升级五年规划，优先保障教学区覆盖', progress: '教学区光纤铺设全部完成，宿舍区方案设计中', results: '已完成教学区光纤铺设', status: '已整改', year: 2025 },
  { id: 10, issueNo: 'ZG-2025-005', college: '物理学院', feedback: '人才引进政策吸引力不足', measures: '修订高层次人才引进办法，提高安家费标准', progress: '新办法草案已起草，正在征求各学院意见', results: '新办法已发布实施', status: '已整改', year: 2025 },
  { id: 11, issueNo: 'ZG-2025-006', college: '商学院', feedback: '图书资源数字化建设滞后', measures: '加大数字资源采购投入，推进自建特色数据库', progress: '已完成数字资源采购招标，特色数据库建设启动', results: '新增电子图书 30 万册', status: '已整改', year: 2025 },
  { id: 12, issueNo: 'ZG-2025-007', college: '交通学院', feedback: '校园交通组织混乱，停车位不足', measures: '优化交通流线设计，新建地下停车场', progress: '交通流线优化方案已通过规委会评审', results: '停车场规划方案已报批', status: '未整改', year: 2025 },
  { id: 13, issueNo: 'ZG-2025-008', college: '生命学部', feedback: '跨学科研究合作机制不健全', measures: '设立跨学科研究基金，建立联合实验室', progress: '跨学科基金项目已征集 25 项申报，联合实验室场所已确定', results: '首批 5 个联合实验室已揭牌', status: '已整改', year: 2025 },
  { id: 14, issueNo: 'ZG-2025-009', college: '基础学部', feedback: '学生心理辅导资源配备不足', measures: '增聘专职心理咨询师 3 名，延长服务时间', progress: '3 名咨询师已完成入职培训，咨询服务时间已延长至晚 9 点', results: '心理咨询师已到岗', status: '已整改', year: 2025 },
  { id: 15, issueNo: 'ZG-2025-010', college: '经管学院', feedback: '外籍教师生活服务保障不到位', measures: '成立外教服务办公室，提供一站式服务', progress: '办公室已挂牌成立，一站式服务流程正在梳理中', results: '方案制定中', status: '未整改', year: 2025 },
  { id: 16, issueNo: 'ZG-2026-001', college: '电气学院', feedback: '研究生导师指导精力投入不足', measures: '制定导师指导工作量化标准，建立定期汇报制度', progress: '量化标准草案已完成，正在征求导师代表意见', results: '方案审议中', status: '未整改', year: 2026 },
  { id: 17, issueNo: 'ZG-2026-002', college: '材料学院', feedback: '学术不端行为预防机制欠缺', measures: '建立学术诚信档案系统，加强论文查重和盲审力度', progress: '学术诚信档案系统已完成开发测试', results: '系统已上线试运行，覆盖全部研究生', status: '已整改', year: 2026 },
  { id: 18, issueNo: 'ZG-2026-003', college: '环境学院', feedback: '校园食堂食品安全监管存在漏洞', measures: '引入第三方食品安全检测机构，安装明厨亮灶监控系统', progress: '第三方检测协议已签署，监控设备已安装 60%', results: '首轮食品安全抽检合格率达 98%', status: '已整改', year: 2026 },
  { id: 19, issueNo: 'ZG-2026-004', college: '经管学院', feedback: '留学生管理服务体系不完善', measures: '设立留学生服务中心，增配多语种辅导员', progress: '留学生服务中心已挂牌，已招聘 2 名多语种辅导员', results: '服务中心已正式运营', status: '已整改', year: 2026 },
  { id: 20, issueNo: 'ZG-2026-005', college: '机电学院', feedback: '科研成果转化率偏低', measures: '设立技术转移办公室，与地方产业园区建立合作机制', progress: '技术转移办公室已成立，与 3 家产业园区签订合作协议', results: '首批 8 项专利进入转化流程', status: '未整改', year: 2026 },
  { id: 21, issueNo: 'ZG-2026-006', college: '建筑学院', feedback: '校园消防安全隐患未彻底排查', measures: '开展全校消防设施大检查，更新老旧消防设备', progress: '已完成 85% 楼宇消防检查，更新灭火器 1200 具', results: '消防设施更新进度 85%', status: '未整改', year: 2026 },
  { id: 22, issueNo: 'ZG-2026-007', college: '未来工学院', feedback: '辅导员队伍专业化程度不高', measures: '制定辅导员职业发展体系，组织专业能力提升培训', progress: '职业发展体系方案已拟定，首期培训已结业', results: '已完成首批 30 名辅导员轮训', status: '已整改', year: 2026 },
  { id: 23, issueNo: 'ZG-2026-008', college: '未来学院', feedback: '校园信息化建设重复投入现象严重', measures: '统一校园信息化建设规划，建立校级信息化项目管理平台', progress: '统一规划已完成编制，管理平台进入开发阶段', results: '规划已通过校长办公会审议', status: '未整改', year: 2026 },
  { id: 24, issueNo: 'ZG-2026-009', college: '仪器学院', feedback: '教师评聘考核流程繁琐效率低', measures: '简化评聘材料提交流程，推行电子化评审系统', progress: '电子化评审系统已完成需求分析，进入开发阶段', results: '需求文档已评审通过', status: '未整改', year: 2026 },
  { id: 25, issueNo: 'ZG-2026-010', college: '数学学院', feedback: '校园绿化养护管理不到位', measures: '引入专业绿化养护外包服务，建立定期巡查考核机制', progress: '已完成服务商招标，绿化养护团队已进场', results: '校园绿化覆盖率提升至 42%', status: '已整改', year: 2026 },
  { id: 26, issueNo: 'ZG-2026-011', college: '航天学院', feedback: '学生创新创业支持体系薄弱', measures: '设立创新创业专项基金，建设校内创业孵化基地', progress: '专项基金 500 万元已到位，孵化基地装修完成 70%', results: '首批 12 个学生创业项目获资助', status: '已整改', year: 2026 },
  { id: 27, issueNo: 'ZG-2026-012', college: '商学院', feedback: '对外合作交流项目缺乏系统性规划', measures: '制定国际化发展五年规划，建立合作项目质量评估机制', progress: '五年规划初稿已完成，质量评估指标体系正在设计', results: '规划处于征求意见阶段', status: '未整改', year: 2026 },
  { id: 28, issueNo: 'ZG-2026-013', college: '计算学部', feedback: '校务信息公开透明度不够', measures: '升级校务公开平台，扩大公开范围和细化公开内容', progress: '公开平台已完成升级改造，新增 15 个公开栏目', results: '平台日均访问量增长 200%', status: '已整改', year: 2026 },
  { id: 29, issueNo: 'ZG-2026-014', college: '物理学院', feedback: '离退休教职工服务保障不足', measures: '建立离退休教职工定期走访制度，完善医疗绿色通道', progress: '定期走访制度已建立，医疗绿色通道已协调落实', results: '已完成首轮全覆盖走访', status: '已整改', year: 2026 },
  { id: 30, issueNo: 'ZG-2026-015', college: '马院', feedback: '校园文化品牌建设缺乏统一规划', measures: '制定校园文化品牌建设方案，整合分散的文化活动资源', progress: '建设方案已完成起草，资源调研摸底工作已完成', results: '方案待校长办公会审议', status: '未整改', year: 2026 },
]

function mockRectificationRates(): RectificationRateDto[] {
  const byYear = new Map<number, RectificationIssueDto[]>()
  for (const r of MOCK_RECTIFICATION_ISSUES) {
    const arr = byYear.get(r.year) ?? []
    arr.push(r)
    byYear.set(r.year, arr)
  }
  const sorted = [...byYear.entries()].sort(([a], [b]) => a - b)
  return sorted.map(([year, issues]) => {
    const total = issues.length
    const rectified = issues.filter((i) => i.status === '已整改').length
    const rate = total === 0 ? 0 : Math.round((rectified / total) * 1000) / 10
    return { year, total, rectified, rate }
  })
}

registerMockHandler((pathname, params) => {
  if (pathname === '/api/rectification/issues') {
    const q = (params.get('search') ?? '').trim().toLowerCase()
    return MOCK_RECTIFICATION_ISSUES.filter((r) => {
      if (!q) return true
      return r.issueNo.toLowerCase().includes(q)
        || r.college.toLowerCase().includes(q)
        || r.feedback.toLowerCase().includes(q)
        || r.status.toLowerCase().includes(q)
        || r.measures.toLowerCase().includes(q)
        || r.progress.toLowerCase().includes(q)
    })
  }
  if (pathname === '/api/rectification/rates') return mockRectificationRates()
  return null
})

export const rectificationApi = {
  listRectificationIssues: (search?: string) =>
    apiGet<RectificationIssueDto[]>('/api/rectification/issues' + (search ? `?search=${encodeURIComponent(search)}` : '')),
  getRectificationRates: () =>
    apiGet<RectificationRateDto[]>('/api/rectification/rates'),
}
