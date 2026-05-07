package com.example.collegeeval.service.eval;

import com.example.collegeeval.api.dto.eval.CollegeCardDto;
import com.example.collegeeval.api.dto.eval.CollegeRadarDto;
import com.example.collegeeval.api.dto.eval.CollegeTrendDto;
import com.example.collegeeval.api.dto.eval.DimensionScoreDto;
import com.example.collegeeval.api.dto.eval.TrendSeriesDto;
import com.example.collegeeval.domain.eval.College;
import com.example.collegeeval.domain.eval.CollegeDimensionScore;
import com.example.collegeeval.repo.eval.CollegeDimensionScoreRepository;
import com.example.collegeeval.repo.eval.CollegeRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CollegeQueryService {
    private final CollegeRepository collegeRepository;
    private final CollegeDimensionScoreRepository scoreRepository;

    public CollegeQueryService(CollegeRepository collegeRepository, CollegeDimensionScoreRepository scoreRepository) {
        this.collegeRepository = collegeRepository;
        this.scoreRepository = scoreRepository;
    }

    @Transactional(readOnly = true)
    public List<CollegeCardDto> listColleges(String search) {
        String s = (search == null) ? "" : search.trim();

        List<College> colleges = s.isEmpty()
                ? collegeRepository.findAll()
                : collegeRepository.findAll().stream()
                        .filter(c -> c.getName().contains(s) || c.getCode().contains(s))
                        .toList();

        Map<Long, List<CollegeDimensionScore>> scoresByCollege = scoreRepository.findAllWithDimensions()
                .stream()
                .collect(java.util.stream.Collectors.groupingBy(sc -> sc.getCollege().getId()));

        List<CollegeCardDto> out = new ArrayList<>();
        for (College c : colleges) {
            List<CollegeDimensionScore> allScores = scoresByCollege.getOrDefault(c.getId(), List.of());
            int year = allScores.stream().mapToInt(CollegeDimensionScore::getYear).max().orElse(0);

            List<CollegeDimensionScore> latestScores = (year == 0)
                    ? List.of()
                    : allScores.stream().filter(sc -> sc.getYear() == year).toList();

            CollegeDimensionScore strong = latestScores.stream()
                    .max(Comparator.comparing(CollegeDimensionScore::getScore)).orElse(null);
            CollegeDimensionScore weak = latestScores.stream()
                    .min(Comparator.comparing(CollegeDimensionScore::getScore)).orElse(null);

            out.add(CollegeCardDto.builder()
                    .id(c.getId())
                    .code(c.getCode())
                    .name(c.getName())
                    .primaryColor(c.getPrimaryColor())
                    .accentColor(c.getAccentColor())
                    .latestYear(year)
                    .strongDimensionName(strong == null ? null : strong.getDimension().getName())
                    .strongScore(strong == null ? BigDecimal.ZERO : strong.getScore())
                    .weakDimensionName(weak == null ? null : weak.getDimension().getName())
                    .weakScore(weak == null ? BigDecimal.ZERO : weak.getScore())
                    .build());
        }
        out.sort(Comparator.comparing(CollegeCardDto::getName));
        return out;
    }

    @Transactional(readOnly = true)
    public CollegeRadarDto getRadar(long collegeId, Integer year) {
        College c = collegeRepository.findById(collegeId).orElseThrow();
        List<Integer> years = scoreRepository.findYears(collegeId);
        int y;
        if (year != null) y = year;
        else y = years.isEmpty() ? 0 : years.get(years.size() - 1);
        List<CollegeDimensionScore> scores = (y == 0) ? List.of() : scoreRepository.findScoresForCollegeYear(collegeId, y);
        List<DimensionScoreDto> ds = scores.stream()
                .map(s -> DimensionScoreDto.builder()
                        .key(s.getDimension().getKey())
                        .name(s.getDimension().getName())
                        .score(s.getScore())
                        .build())
                .toList();
        return CollegeRadarDto.builder()
                .collegeId(collegeId)
                .collegeName(c.getName())
                .year(y)
                .availableYears(years)
                .scores(ds)
                .build();
    }

    @Transactional(readOnly = true)
    public List<CollegeRadarDto> getAllRadars(long collegeId) {
        College c = collegeRepository.findById(collegeId).orElseThrow();
        List<CollegeDimensionScore> all = scoreRepository.findAllScoresForCollege(collegeId);

        Map<Integer, List<CollegeDimensionScore>> grouped = new LinkedHashMap<>();
        for (CollegeDimensionScore s : all) {
            grouped.computeIfAbsent(s.getYear(), k -> new ArrayList<>()).add(s);
        }

        List<Integer> years = new ArrayList<>(grouped.keySet());

        List<CollegeRadarDto> out = new ArrayList<>();
        for (Map.Entry<Integer, List<CollegeDimensionScore>> e : grouped.entrySet()) {
            int y = e.getKey();
            List<DimensionScoreDto> ds = e.getValue().stream()
                    .map(s -> DimensionScoreDto.builder()
                            .key(s.getDimension().getKey())
                            .name(s.getDimension().getName())
                            .score(s.getScore())
                            .build())
                    .toList();
            out.add(CollegeRadarDto.builder()
                    .collegeId(collegeId)
                    .collegeName(c.getName())
                    .year(y)
                    .availableYears(years)
                    .scores(ds)
                    .build());
        }
        return out;
    }

    @Transactional(readOnly = true)
    public CollegeTrendDto getTrend(long collegeId) {
        College c = collegeRepository.findById(collegeId).orElseThrow();
        List<Integer> years = scoreRepository.findYears(collegeId);
        List<CollegeDimensionScore> all = scoreRepository.findAllScoresForCollege(collegeId);

        Map<String, String> dimKeyToName = new LinkedHashMap<>();
        for (CollegeDimensionScore s : all) {
            dimKeyToName.putIfAbsent(s.getDimension().getKey(), s.getDimension().getName());
        }

        Map<String, Map<Integer, BigDecimal>> lookup = new LinkedHashMap<>();
        for (String key : dimKeyToName.keySet()) {
            lookup.put(key, new LinkedHashMap<>());
        }
        for (CollegeDimensionScore s : all) {
            lookup.get(s.getDimension().getKey()).put(s.getYear(), s.getScore());
        }

        List<TrendSeriesDto> series = new ArrayList<>();
        for (String key : dimKeyToName.keySet()) {
            List<BigDecimal> values = new ArrayList<>();
            for (Integer y : years) {
                values.add(lookup.get(key).getOrDefault(y, BigDecimal.ZERO));
            }
            series.add(TrendSeriesDto.builder()
                    .key(key)
                    .name(dimKeyToName.get(key))
                    .scores(values)
                    .build());
        }

        return CollegeTrendDto.builder()
                .collegeId(collegeId)
                .collegeName(c.getName())
                .years(years)
                .series(series)
                .build();
    }
}
