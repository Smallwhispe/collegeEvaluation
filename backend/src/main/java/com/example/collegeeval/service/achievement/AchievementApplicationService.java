package com.example.collegeeval.service.achievement;

import com.example.collegeeval.api.dto.achievement.AchievementApplicationDto;
import com.example.collegeeval.domain.achievement.AchievementApplication;
import com.example.collegeeval.repo.achievement.AchievementApplicationRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AchievementApplicationService {
    private final AchievementApplicationRepository repository;

    public AchievementApplicationService(AchievementApplicationRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<AchievementApplicationDto> list(String search) {
        String s = (search == null) ? "" : search.trim();
        List<AchievementApplication> list = s.isEmpty() ? repository.findAllOrdered() : repository.search(s);
        return list.stream().map(this::toDto).toList();
    }

    private AchievementApplicationDto toDto(AchievementApplication r) {
        return AchievementApplicationDto.builder()
                .id(r.getId())
                .title(r.getTitle())
                .source(r.getSource())
                .category(r.getCategory())
                .description(r.getDescription())
                .appliedUnit(r.getAppliedUnit())
                .effect(r.getEffect())
                .year(r.getYear())
                .build();
    }
}
