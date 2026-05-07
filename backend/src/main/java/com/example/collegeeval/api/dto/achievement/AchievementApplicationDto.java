package com.example.collegeeval.api.dto.achievement;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AchievementApplicationDto {
    private long id;
    private String title;
    private String source;
    private String category;
    private String description;
    private String appliedUnit;
    private String effect;
    private int year;
}
