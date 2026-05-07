package com.example.collegeeval.api.dto.eval;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DimensionScoreDto {

    private String key;
    private String name;
    private BigDecimal score;
}
