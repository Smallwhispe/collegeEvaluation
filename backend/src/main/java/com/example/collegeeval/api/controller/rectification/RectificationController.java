package com.example.collegeeval.api.controller.rectification;

import com.example.collegeeval.api.dto.rectification.RectificationIssueDto;
import com.example.collegeeval.api.dto.rectification.RectificationRateDto;
import com.example.collegeeval.service.rectification.RectificationService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rectification")
public class RectificationController {
    private final RectificationService service;

    public RectificationController(RectificationService service) {
        this.service = service;
    }

    @GetMapping("/issues")
    public List<RectificationIssueDto> list(@RequestParam(value = "search", required = false) String search) {
        return service.list(search);
    }

    @GetMapping("/rates")
    public List<RectificationRateDto> rates() {
        return service.rates();
    }
}
