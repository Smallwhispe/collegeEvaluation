package com.example.collegeeval.repo.inspection;

import com.example.collegeeval.domain.inspection.CampusInspection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CampusInspectionRepository extends JpaRepository<CampusInspection, Long> {

    @Query("""
            select r from CampusInspection r
            where (:search is null or :search = ''
                   or r.campus like %:search%
                   or r.items like %:search%
                   or r.findings like %:search%
                   or r.rectification like %:search%
                   or r.status like %:search%
                   or r.inspector like %:search%)
            order by r.inspectDate, r.campus
            """)
    List<CampusInspection> search(@Param("search") String search);

    @Query("select r from CampusInspection r order by r.inspectDate, r.campus")
    List<CampusInspection> findAllOrdered();
}
