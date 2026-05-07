## 学院发展评估系统（React + Spring Boot + MySQL + Excel）

### 功能与页面

- **页面1（`/`）**：学院卡片列表（搜索 + 点击卡片进入学院页 + Excel 导入）
- **页面2（`/college/:collegeId`）**：学院 6 维雷达图（选择年份；**点击雷达图跳转页面3**）
- **页面3（`/college/:collegeId/detail`）**：6 个维度的年度趋势折线（分页每页 3 个）

### 前后端联调对照

从联调视角看，页面、前端 API、后端接口和后端实现的对应关系如下：

| 前端页面 | 路由 | 前端调用 | 后端接口 | 后端入口 | 后端业务 |
| --- | --- | --- | --- | --- | --- |
| 学院列表页 | `/` | `api.listColleges(search)` | `GET /api/colleges` | `CollegeController.list()` | `CollegeQueryService.listColleges()` |
| 学院列表页导入 Excel | `/` | `api.importExcel(file)` | `POST /api/import/excel` | `ImportController.importExcel()` | `ExcelImportService.importExcel()` |
| 学院雷达页 | `/college/:collegeId` | `api.getRadar(collegeId, year)` | `GET /api/colleges/{id}/radar` | `CollegeController.radar()` | `CollegeQueryService.getRadar()` |
| 学院趋势页 | `/college/:collegeId/detail` | `api.getTrend(collegeId)` | `GET /api/colleges/{id}/trend` | `CollegeController.trend()` | `CollegeQueryService.getTrend()` |

#### 联调顺序建议

1. 先打开首页 `/`，确认 `GET /api/colleges` 能正常返回学院卡片数据。
2. 点击某个学院进入雷达页，确认 `GET /api/colleges/{id}/radar` 返回指定学院和年份的维度分数。
3. 在雷达页点击“查看趋势”或雷达图，进入趋势页，确认 `GET /api/colleges/{id}/trend` 返回多年的维度曲线数据。
4. 在首页上传 Excel，确认 `POST /api/import/excel` 返回导入结果，并再次触发首页列表刷新。

#### 前端源码定位

- 路由分发见 `frontend/src/App.tsx`
- 页面调用接口见 `frontend/src/pages/CollegesPage.tsx`
- 页面调用接口见 `frontend/src/pages/CollegeRadarPage.tsx`
- 页面调用接口见 `frontend/src/pages/CollegeDetailPage.tsx`
- 前端统一 API 出口见 `frontend/src/api.ts`

#### 后端源码定位

- 列表、雷达图、趋势图接口见 `backend/src/main/java/com/example/collegeeval/api/CollegeController.java`
- Excel 导入接口见 `backend/src/main/java/com/example/collegeeval/api/ImportController.java`
- 列表、雷达图、趋势图业务组装见 `backend/src/main/java/com/example/collegeeval/service/CollegeQueryService.java`
- Excel 导入业务见 `backend/src/main/java/com/example/collegeeval/service/ExcelImportService.java`

### 后端（Spring Boot）

#### 1) 准备 MySQL

创建数据库（字符集建议 utf8mb4）：

```sql
CREATE DATABASE IF NOT EXISTS college_eval DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

修改后端配置 `backend/src/main/resources/application.yml` 中的 MySQL 账号密码：

- `spring.datasource.username`
- `spring.datasource.password`

#### 2) 启动后端

```bash
cd backend
mvn spring-boot:run
```

后端默认端口：`http://localhost:8080`

#### 3) 后端接口

- `GET /api/colleges?search=xxx`
- `GET /api/colleges/{id}/radar?year=2023`
- `GET /api/colleges/{id}/trend`
- `POST /api/import/excel`（`multipart/form-data`，字段名 `file`）

### 前端（React）

#### 1) 安装与启动

```bash
cd frontend
npm install
npm run dev
```

前端默认端口：`http://localhost:5173`

#### 2) 配置后端地址（可选）

默认后端地址是 `http://localhost:8080`。如需修改，新增前端环境变量：

- `frontend/.env.local`

内容例如：

```ini
VITE_API_BASE=http://localhost:8080
```

### Excel 导入格式

上传 `.xlsx`，**第一行必须是表头**，第一张 sheet 生效。

表头（固定顺序）：

1. `code`（学院编码，唯一）
2. `name`（学院名称）
3. `year`（年份）
4. `人才培养`
5. `科学研究和平台建设`
6. `师资队伍建设`
7. `国际交流合作`
8. `党建思想政治`
9. `学科专业建设`

示例模板见：

- `excel-template.csv`：UTF-8 编码，**Windows Excel 直接双击打开可能显示乱码**
- `excel-template-utf8-bom.csv`：UTF-8 with BOM，**适合 Windows Excel 直接打开不乱码**

建议做法：

- 用 `excel-template-utf8-bom.csv` 在 Excel 打开后，另存为 `.xlsx` 再上传
- 或者在 Excel 里用"数据 -> 自文本/CSV"导入，并选择编码 **65001: UTF-8**

### Nginx 部署（推荐）

当前默认部署模式下，前端静态资源（JS / CSS）和后端 API 都由 Spring Boot 内嵌 Tomcat 统一提供。高并发场景下推荐将静态资源交给 Nginx 分离处理。

#### 部署架构

```
浏览器 → Nginx (80) ─┬─ /assets/* /vite.svg /index.html → 直接返回静态文件
                      └─ /api/* → 反向代理到 Spring Boot (8080)
```

**好处**：静态文件由 Nginx 直接返回（不占用 Tomcat 线程），启用 Gzip 压缩和强缓存，5000 并发时后端只处理 API。

#### 快速部署步骤

1. 在前端目录构建静态产物：
   ```bash
   cd frontend
   npm run build
   ```

2. 启动后端：
   ```bash
   dist\CollegeEval\CollegeEval.exe
   ```

3. 修改 `nginx.conf` 中的 `root` 路径为本机实际路径（已默认为 `D:/exe/frontend/dist`）

4. 启动 Nginx：
   ```bash
   nginx -c D:/exe/nginx.conf
   ```

5. 浏览器访问 `http://localhost`（无需端口号）

#### 配置文件

完整 nginx 配置见项目根目录 [nginx.conf](file:///d:/exe/nginx.conf)，关键配置说明：

| 配置块 | 作用 |
| --- | --- |
| `location /assets/` | 静态 JS/CSS 文件，设置一年强缓存 |
| `location /api/` | API 请求反向代理到 Spring Boot 8080 端口 |
| `location /` | SPA 前端路由回退到 index.html |
| `gzip on` | 对文本类文件启用 Gzip 压缩 |
| `client_max_body_size 50m` | 允许上传较大 Excel 文件 |
