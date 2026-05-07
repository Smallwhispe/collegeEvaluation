package com.example.collegeeval.service.rectification;

import com.example.collegeeval.api.dto.rectification.RectificationIssueDto;
import com.example.collegeeval.api.dto.rectification.RectificationRateDto;
import com.example.collegeeval.domain.rectification.RectificationIssue;
import com.example.collegeeval.repo.rectification.RectificationIssueRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RectificationService {
    private final RectificationIssueRepository repository;

    public RectificationService(RectificationIssueRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<RectificationIssueDto> list(String search) {
        String s = (search == null) ? "" : search.trim();
        List<RectificationIssue> issues = s.isEmpty() ? repository.findAllOrdered() : repository.search(s);
        return issues.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public List<RectificationRateDto> rates() {
        List<RectificationIssue> all = repository.findAll();
        Map<Integer, List<RectificationIssue>> byYear = new LinkedHashMap<>();
        for (RectificationIssue r : all) {
            byYear.computeIfAbsent(r.getYear(), k -> new ArrayList<>()).add(r);
        }

        List<RectificationRateDto> out = new ArrayList<>();
        for (Map.Entry<Integer, List<RectificationIssue>> e : byYear.entrySet()) {
            int year = e.getKey();
            List<RectificationIssue> issues = e.getValue();
            int total = issues.size();
            long rectified = issues.stream().filter(i -> "已整改".equals(i.getStatus())).count();
            BigDecimal rate = total == 0 ? BigDecimal.ZERO
                    : BigDecimal.valueOf(rectified * 100.0 / total).setScale(1, RoundingMode.HALF_UP);
            out.add(RectificationRateDto.builder()
                    .year(year)
                    .total(total)
                    .rectified((int) rectified)
                    .rate(rate)
                    .build());
        }
        return out;
    }

    private RectificationIssueDto toDto(RectificationIssue r) {
        return RectificationIssueDto.builder()
                .id(r.getId())
                .issueNo(r.getIssueNo())
                .college(r.getCollege())
                .feedback(r.getFeedback())
                .measures(r.getMeasures())
                .progress(r.getProgress())
                .results(r.getResults())
                .status(r.getStatus())
                .year(r.getYear())
                .build();
    }
}
