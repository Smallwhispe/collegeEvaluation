package com.example.collegeeval.service.inspection;

import com.example.collegeeval.api.dto.inspection.CampusInspectionDto;
import com.example.collegeeval.domain.inspection.CampusInspection;
import com.example.collegeeval.repo.inspection.CampusInspectionRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CampusInspectionService {
    private final CampusInspectionRepository repository;

    public CampusInspectionService(CampusInspectionRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CampusInspectionDto> list(String search) {
        String s = (search == null) ? "" : search.trim();
        List<CampusInspection> list = s.isEmpty() ? repository.findAllOrdered() : repository.search(s);
        return list.stream().map(this::toDto).toList();
    }

    private CampusInspectionDto toDto(CampusInspection r) {
        return CampusInspectionDto.builder()
                .id(r.getId())
                .campus(r.getCampus())
                .inspectDate(r.getInspectDate())
                .items(r.getItems())
                .findings(r.getFindings())
                .rectification(r.getRectification())
                .status(r.getStatus())
                .inspector(r.getInspector())
                .build();
    }
}
