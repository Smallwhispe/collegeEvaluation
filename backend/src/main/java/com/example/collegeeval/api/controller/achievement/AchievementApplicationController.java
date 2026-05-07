package com.example.collegeeval.api.controller.achievement;

import com.example.collegeeval.api.dto.achievement.AchievementApplicationDto;
import com.example.collegeeval.service.achievement.AchievementApplicationService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/achievement")
public class AchievementApplicationController {
    private final AchievementApplicationService service;

    public AchievementApplicationController(AchievementApplicationService service) {
        this.service = service;
    }

    @GetMapping("/list")
    public List<AchievementApplicationDto> list(@RequestParam(value = "search", required = false) String search) {
        return service.list(search);
    }
}
