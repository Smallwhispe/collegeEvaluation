package com.example.collegeeval.api.dto.rectification;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RectificationIssueDto {
    private long id;
    private String issueNo;
    private String college;
    private String feedback;
    private String measures;
    private String progress;
    private String results;
    private String status;
    private int year;
}
