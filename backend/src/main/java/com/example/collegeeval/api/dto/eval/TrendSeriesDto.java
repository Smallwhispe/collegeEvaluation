package com.example.collegeeval.api.dto.eval;

import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrendSeriesDto {

    private String key;
    private String name;
    private List<BigDecimal> scores;
}
