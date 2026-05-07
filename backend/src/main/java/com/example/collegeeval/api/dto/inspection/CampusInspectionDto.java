package com.example.collegeeval.api.dto.inspection;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CampusInspectionDto {
    private long id;
    private String campus;
    private String inspectDate;
    private String items;
    private String findings;
    private String rectification;
    private String status;
    private String inspector;
}
