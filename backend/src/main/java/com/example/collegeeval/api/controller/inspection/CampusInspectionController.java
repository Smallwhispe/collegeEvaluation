package com.example.collegeeval.api.controller.inspection;

import com.example.collegeeval.api.dto.inspection.CampusInspectionDto;
import com.example.collegeeval.service.inspection.CampusInspectionService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/inspection")
public class CampusInspectionController {
    private final CampusInspectionService service;

    public CampusInspectionController(CampusInspectionService service) {
        this.service = service;
    }

    @GetMapping("/list")
    public List<CampusInspectionDto> list(@RequestParam(value = "search", required = false) String search) {
        return service.list(search);
    }
}
