-- ============================================================
-- 数据库表结构定义
-- 三表设计：学院主表、维度字典表、学院年度维度分数事实表
-- ============================================================

-- 用户表：存储登录账号信息
CREATE TABLE IF NOT EXISTS app_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL UNIQUE,
  password VARCHAR(128) NOT NULL,
  display_name VARCHAR(64) NOT NULL,
  role VARCHAR(16) NOT NULL
);

-- 学院主数据表：每行代表一个学院
CREATE TABLE IF NOT EXISTS college (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  primary_color VARCHAR(16) NULL,
  accent_color VARCHAR(16) NULL
);

-- 评价维度字典表：定义系统的 6 个评价维度及其排序
CREATE TABLE IF NOT EXISTS dimension (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  dim_key VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL
);

-- 学院年度维度分数事实表：核心数据表
-- 一条记录 = 某学院 × 某年份 × 某维度 × 分数值
CREATE TABLE IF NOT EXISTS college_dimension_score (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  college_id BIGINT NOT NULL,
  "year" INT NOT NULL,
  dimension_id BIGINT NOT NULL,
  score DECIMAL(6,2) NOT NULL,
  CONSTRAINT fk_cds_college FOREIGN KEY (college_id) REFERENCES college(id),
  CONSTRAINT fk_cds_dimension FOREIGN KEY (dimension_id) REFERENCES dimension(id),
  CONSTRAINT uk_cds UNIQUE (college_id, "year", dimension_id)
);

-- 巡视整改问题表
CREATE TABLE IF NOT EXISTS rectification_issue (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  issue_no VARCHAR(32) NOT NULL,
  college VARCHAR(64) DEFAULT '',
  feedback VARCHAR(1024) NOT NULL,
  measures VARCHAR(2048) NOT NULL,
  progress VARCHAR(2048) DEFAULT '',
  results VARCHAR(2048) DEFAULT '',
  status VARCHAR(8) NOT NULL,
  "year" INT NOT NULL
);

-- 校区巡查记录表
CREATE TABLE IF NOT EXISTS campus_inspection (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  campus VARCHAR(64) NOT NULL,
  inspect_date VARCHAR(32) NOT NULL,
  items VARCHAR(1024) NOT NULL,
  findings VARCHAR(2048) NOT NULL,
  rectification VARCHAR(2048) DEFAULT '',
  status VARCHAR(8) NOT NULL,
  inspector VARCHAR(64) NOT NULL
);

-- 成果运用记录表
CREATE TABLE IF NOT EXISTS achievement_application (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  source VARCHAR(64) NOT NULL,
  category VARCHAR(64) NOT NULL,
  description VARCHAR(2048) NOT NULL,
  applied_unit VARCHAR(128) NOT NULL,
  effect VARCHAR(1024) NOT NULL,
  "year" INT NOT NULL
);

