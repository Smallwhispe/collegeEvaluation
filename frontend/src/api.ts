export { authToken, loadUser, saveUser, clearUser } from './api/mock'
export type { LoginResponse } from './api/mock'

export type { LoginRequest } from './api/auth'
export { authApi } from './api/auth'

export type { CollegeCardDto, CollegeRadarDto, CollegeTrendDto, DimensionScoreDto, TrendSeriesDto, ImportResultDto } from './api/eval'
export { evalApi } from './api/eval'

export type { RectificationIssueDto, RectificationRateDto } from './api/rectification'
export { rectificationApi } from './api/rectification'

export type { CampusInspectionDto } from './api/inspection'
export { inspectionApi } from './api/inspection'

export type { AchievementApplicationDto } from './api/achievement'
export { achievementApi } from './api/achievement'

import { authApi } from './api/auth'
import { evalApi } from './api/eval'
import { rectificationApi } from './api/rectification'
import { inspectionApi } from './api/inspection'
import { achievementApi } from './api/achievement'

export const api = {
  ...authApi,
  ...evalApi,
  ...rectificationApi,
  ...inspectionApi,
  ...achievementApi,
}
