package com.example.collegeeval.repo.eval;

import com.example.collegeeval.domain.eval.CollegeDimensionScore;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CollegeDimensionScoreRepository extends JpaRepository<CollegeDimensionScore, Long> {

    @Query("""
            select distinct s.year
            from CollegeDimensionScore s
            where s.college.id = :collegeId
            order by s.year asc
            """)
    List<Integer> findYears(@Param("collegeId") long collegeId);

    @Query("""
            select s
            from CollegeDimensionScore s
            join fetch s.dimension d
            where s.college.id = :collegeId
              and s.year = :year
            order by d.sortOrder asc
            """)
    List<CollegeDimensionScore> findScoresForCollegeYear(@Param("collegeId") long collegeId, @Param("year") int year);

    @Query("""
            select s
            from CollegeDimensionScore s
            join fetch s.dimension d
            where s.college.id = :collegeId
            order by s.year asc, d.sortOrder asc
            """)
    List<CollegeDimensionScore> findAllScoresForCollege(@Param("collegeId") long collegeId);

    @Query("select max(s.year) from CollegeDimensionScore s where s.college.id = :collegeId")
    Integer findLatestYear(@Param("collegeId") long collegeId);

    @Query("""
            select s
            from CollegeDimensionScore s
            join fetch s.dimension d
            order by s.college.id, s.year asc, d.sortOrder asc
            """)
    List<CollegeDimensionScore> findAllWithDimensions();

    @Query("""
            select s
            from CollegeDimensionScore s
            where s.college.id = :collegeId
              and s.year = :year
              and s.dimension.id = :dimensionId
            """)
    Optional<CollegeDimensionScore> findOne(@Param("collegeId") long collegeId,
                                           @Param("year") int year,
                                           @Param("dimensionId") long dimensionId);
}
