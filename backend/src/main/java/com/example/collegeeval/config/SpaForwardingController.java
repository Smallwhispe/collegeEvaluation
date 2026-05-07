package com.example.collegeeval.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * 处理非 API 请求链路中的最后一步。
 * <p>
 * 当浏览器直接访问 /college/3 这类前端路由时，Spring 并没有对应的后端控制器，
 * 因此这里会把请求转发到 index.html，再交给 React Router 继续处理。
 */
@Controller
public class SpaForwardingController {

    /**
     * 将单页应用的深链接转发到前端入口页。
     */
    @RequestMapping(value = {
            "/{path:[^\\.]*}",
            "/**/{path:[^\\.]*}"
    })
    public String forward() {
        return "forward:/index.html";
    }
}

