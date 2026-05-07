package com.example.collegeeval.api.controller.eval;

import com.example.collegeeval.api.dto.eval.CollegeCardDto;
import com.example.collegeeval.api.dto.eval.CollegeRadarDto;
import com.example.collegeeval.api.dto.eval.CollegeTrendDto;
import com.example.collegeeval.api.dto.eval.ImportResultDto;
import com.example.collegeeval.service.eval.CollegeQueryService;
import com.example.collegeeval.service.eval.ExcelImportService;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/colleges")
public class CollegeController {
    private final CollegeQueryService queryService;

    public CollegeController(CollegeQueryService queryService) {
        this.queryService = queryService;
    }

    @GetMapping
    public List<CollegeCardDto> list(@RequestParam(value = "search", required = false) String search) {
        return queryService.listColleges(search);
    }

    @GetMapping("/{id}/radar")
    public CollegeRadarDto radar(@PathVariable("id") long id,
                                 @RequestParam(value = "year", required = false) Integer year) {
        return queryService.getRadar(id, year);
    }

    @GetMapping("/{id}/all-radars")
    public List<CollegeRadarDto> allRadars(@PathVariable("id") long id) {
        return queryService.getAllRadars(id);
    }

    @GetMapping("/{id}/trend")
    public CollegeTrendDto trend(@PathVariable("id") long id) {
        return queryService.getTrend(id);
    }
}

@RestController
@RequestMapping("/api/import")
class ImportController {
    private final ExcelImportService excelImportService;

    ImportController(ExcelImportService excelImportService) {
        this.excelImportService = excelImportService;
    }

    @PostMapping(value = "/excel", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ImportResultDto importExcel(@RequestPart("file") MultipartFile file,
                                        jakarta.servlet.http.HttpServletRequest request) {
        if (!"admin".equals(request.getAttribute("userRole"))) {
            throw new IllegalArgumentException("仅管理员可操作");
        }
        return excelImportService.importExcel(file);
    }
}
