package com.example.collegeeval;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 后端启动入口。
 * <p>
 * 启动流程：
 * 1. 加载 Spring 配置和基础设施 Bean；
 * 2. 初始化数据源、JPA 与 SQL 脚本；
 * 3. 注册控制器、服务和仓库 Bean；
 * 4. 启动内嵌 Web 服务器并对外暴露 /api 接口。
 */
@SpringBootApplication
public class CollegeEvalApplication {
    /**
     * 启动整个 Spring Boot 应用。
     */
    public static void main(String[] args) {
        SpringApplication.run(CollegeEvalApplication.class, args);
    }
}
