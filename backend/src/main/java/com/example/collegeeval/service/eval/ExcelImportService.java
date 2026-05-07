package com.example.collegeeval.service.eval;

import com.example.collegeeval.api.dto.eval.ImportResultDto;
import com.example.collegeeval.domain.eval.College;
import com.example.collegeeval.domain.eval.CollegeDimensionScore;
import com.example.collegeeval.domain.eval.Dimension;
import com.example.collegeeval.repo.eval.CollegeDimensionScoreRepository;
import com.example.collegeeval.repo.eval.CollegeRepository;
import com.example.collegeeval.repo.eval.DimensionRepository;
import java.io.InputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ExcelImportService {
    private final CollegeRepository collegeRepository;
    private final DimensionRepository dimensionRepository;
    private final CollegeDimensionScoreRepository scoreRepository;

    private static final DataFormatter FORMATTER = new DataFormatter(Locale.CHINA);

    public ExcelImportService(CollegeRepository collegeRepository,
                              DimensionRepository dimensionRepository,
                              CollegeDimensionScoreRepository scoreRepository) {
        this.collegeRepository = collegeRepository;
        this.dimensionRepository = dimensionRepository;
        this.scoreRepository = scoreRepository;
    }

    @Transactional
    public ImportResultDto importExcel(MultipartFile file) {
        int rows = 0;
        int upsertedColleges = 0;
        int upsertedScores = 0;

        Map<String, Dimension> dimByNameOrKey = new HashMap<>();
        List<Dimension> dims = dimensionRepository.findAllByOrderBySortOrderAsc();
        for (Dimension d : dims) {
            dimByNameOrKey.put(norm(d.getName()), d);
            dimByNameOrKey.put(norm(d.getKey()), d);
        }

        try (InputStream in = file.getInputStream(); Workbook wb = new XSSFWorkbook(in)) {
            Sheet sheet = wb.getNumberOfSheets() > 0 ? wb.getSheetAt(0) : null;
            if (sheet == null) return ImportResultDto.builder().rows(0).upsertedColleges(0).upsertedScores(0).build();

            Row header = sheet.getRow(sheet.getFirstRowNum());
            if (header == null) return ImportResultDto.builder().rows(0).upsertedColleges(0).upsertedScores(0).build();

            Map<Integer, Dimension> colToDim = new HashMap<>();
            for (Cell cell : header) {
                String h = norm(FORMATTER.formatCellValue(cell));
                Dimension d = dimByNameOrKey.get(h);
                if (d != null) colToDim.put(cell.getColumnIndex(), d);
            }

            for (int r = header.getRowNum() + 1; r <= sheet.getLastRowNum(); r++) {
                Row row = sheet.getRow(r);
                if (row == null) continue;
                String code = getString(row.getCell(0));
                String name = getString(row.getCell(1));
                Integer year = getInt(row.getCell(2));
                if (code == null || code.isBlank() || year == null) continue;

                College college = collegeRepository.findByCode(code).orElseGet(College::new);
                boolean isNewCollege = college.getId() == null;
                college.setCode(code);
                if (name != null && !name.isBlank()) college.setName(name);
                if (college.getName() == null || college.getName().isBlank()) college.setName(code);
                college = collegeRepository.save(college);
                if (isNewCollege) upsertedColleges++;

                for (Map.Entry<Integer, Dimension> e : colToDim.entrySet()) {
                    BigDecimal score = getDecimal(row.getCell(e.getKey()));
                    if (score == null) continue;
                    Dimension dim = e.getValue();

                    CollegeDimensionScore cds = scoreRepository.findOne(college.getId(), year, dim.getId())
                            .orElseGet(CollegeDimensionScore::new);
                    cds.setCollege(college);
                    cds.setYear(year);
                    cds.setDimension(dim);
                    cds.setScore(score);
                    scoreRepository.save(cds);
                    upsertedScores++;
                }
                rows++;
            }
        } catch (Exception ex) {
            throw new IllegalArgumentException("Excel 解析失败: " + ex.getMessage(), ex);
        }

        return ImportResultDto.builder()
                .rows(rows)
                .upsertedColleges(upsertedColleges)
                .upsertedScores(upsertedScores)
                .build();
    }

    private static String norm(String s) {
        if (s == null) return null;
        return s.trim().toLowerCase(Locale.ROOT);
    }

    private static String getString(Cell cell) {
        if (cell == null) return null;
        return FORMATTER.formatCellValue(cell).trim();
    }

    private static Integer getInt(Cell cell) {
        BigDecimal d = getDecimal(cell);
        if (d == null) return null;
        return d.intValue();
    }

    private static BigDecimal getDecimal(Cell cell) {
        if (cell == null) return null;
        if (cell.getCellType() == CellType.NUMERIC) {
            return BigDecimal.valueOf(cell.getNumericCellValue()).setScale(2, RoundingMode.HALF_UP);
        }
        String s = FORMATTER.formatCellValue(cell);
        if (s == null) return null;
        s = s.trim();
        if (s.isEmpty()) return null;
        try {
            return new BigDecimal(s).setScale(2, RoundingMode.HALF_UP);
        } catch (NumberFormatException ignore) {
            return null;
        }
    }
}
