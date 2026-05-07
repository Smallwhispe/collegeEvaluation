package com.example.collegeeval.api.dto.rectification;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RectificationRateDto {
    private int year;
    private int total;
    private int rectified;
    private BigDecimal rate;
}
