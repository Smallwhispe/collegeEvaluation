package com.example.collegeeval.api.dto.eval;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CollegeTrendDto {

    private long collegeId;
    private String collegeName;
    private List<Integer> years;
    private List<TrendSeriesDto> series;
}
