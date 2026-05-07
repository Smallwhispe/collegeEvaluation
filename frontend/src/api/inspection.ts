import { registerMockHandler, apiGet } from './mock'

export type CampusInspectionDto = {
  id: number
  campus: string
  inspectDate: string
  items: string
  findings: string
  rectification: string
  status: string
  inspector: string
}

const MOCK_INSPECTIONS: CampusInspectionDto[] = [
  { id: 1,  campus: '一校区', inspectDate: '2025-03-15', items: '教学楼A栋、图书馆', findings: '消防通道堆放杂物，应急灯部分失效', rectification: '已清理消防通道，更换应急灯 12 盏', status: '已整改', inspector: '张建国' },
  { id: 2,  campus: '一校区', inspectDate: '2025-03-15', items: '学生食堂', findings: '后厨卫生情况一般，食品留样不规范', rectification: '重新培训后厨人员，完善留样制度', status: '已整改', inspector: '张建国' },
  { id: 3,  campus: '二校区', inspectDate: '2025-03-20', items: '实验室大楼', findings: '危化品存放柜未上锁，通风系统老化', rectification: '已更换智能锁柜，启动通风系统改造工程', status: '已整改', inspector: '李爱民' },
  { id: 4,  campus: '二校区', inspectDate: '2025-03-20', items: '体育场馆', findings: '篮球场地板起翘，存在安全隐患', rectification: '地板维修工程流标，重新组织招标', status: '未整改', inspector: '李爱民' },
  { id: 5,  campus: '三校区', inspectDate: '2025-04-02', items: '学生宿舍 1-5 号楼', findings: '部分宿舍违规使用大功率电器', rectification: '开展安全教育，加装智能限电装置', status: '已整改', inspector: '王校办' },
  { id: 6,  campus: '三校区', inspectDate: '2025-04-02', items: '行政办公楼', findings: '安防监控存在盲区，门禁系统部分损坏', rectification: '新增监控点位 8 个，修复门禁 3 处', status: '已整改', inspector: '王校办' },
  { id: 7,  campus: '一校区', inspectDate: '2025-04-15', items: '综合实验楼', findings: '部分实验室缺少安全操作规程上墙', rectification: '已完成全部实验室制度上墙', status: '已整改', inspector: '赵评估' },
  { id: 8,  campus: '一校区', inspectDate: '2025-04-15', items: '校医院', findings: '急救设备配置不足，部分药品过期', rectification: '新增 AED 3 台，清理过期药品', status: '已整改', inspector: '赵评估' },
  { id: 9,  campus: '二校区', inspectDate: '2025-05-10', items: '校园道路及路灯', findings: '主干道路灯 20% 不亮，人行道破损', rectification: '已修复路灯 15 盏，人行道修补中', status: '未整改', inspector: '张建国' },
  { id: 10, campus: '三校区', inspectDate: '2025-05-20', items: '配电房及水泵房', findings: '配电房电缆老化，水泵房无备用泵', rectification: '电缆更换已立项，备用泵已采购待安装', status: '未整改', inspector: '李爱民' },
  { id: 11, campus: '一校区', inspectDate: '2025-06-05', items: '网络中心机房', findings: '机房空调制冷效果差，UPS 电池老化', rectification: '空调已更换，UPS 电池已全部更换', status: '已整改', inspector: '王校办' },
  { id: 12, campus: '二校区', inspectDate: '2025-06-12', items: '污水处理站', findings: '处理设备运行噪音超标，出水指标偶有波动', rectification: '噪音治理方案制定中，设备大修计划已报批', status: '未整改', inspector: '赵评估' },
]

registerMockHandler((pathname, params) => {
  if (pathname === '/api/inspection/list') {
    const q = (params.get('search') ?? '').trim().toLowerCase()
    return MOCK_INSPECTIONS.filter((r) => {
      if (!q) return true
      return r.campus.toLowerCase().includes(q)
        || r.items.toLowerCase().includes(q)
        || r.findings.toLowerCase().includes(q)
        || r.status.toLowerCase().includes(q)
        || r.inspector.toLowerCase().includes(q)
    })
  }
  return null
})

export const inspectionApi = {
  listInspections: (search?: string) =>
    apiGet<CampusInspectionDto[]>('/api/inspection/list' + (search ? `?search=${encodeURIComponent(search)}` : '')),
}
