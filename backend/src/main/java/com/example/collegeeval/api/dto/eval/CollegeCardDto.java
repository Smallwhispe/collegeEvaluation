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
public class CollegeCardDto {

    private long id;
    private String code;
    private String name;
    private String primaryColor;
    private String accentColor;
    private int latestYear;
    private String strongDimensionName;
    private BigDecimal strongScore;
    private String weakDimensionName;
    private BigDecimal weakScore;
}
