package com.example.collegeeval.api.dto.eval;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImportResultDto {

    private int rows;
    private int upsertedColleges;
    private int upsertedScores;
}
