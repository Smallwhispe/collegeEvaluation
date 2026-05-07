package com.example.collegeeval.repo.rectification;

import com.example.collegeeval.domain.rectification.RectificationIssue;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RectificationIssueRepository extends JpaRepository<RectificationIssue, Long> {

    @Query("""
            select r from RectificationIssue r
            where (:search is null or :search = ''
                   or r.college like %:search%
                   or r.feedback like %:search%
                   or r.measures like %:search%
                   or r.progress like %:search%
                   or r.issueNo like %:search%
                   or r.status like %:search%)
            order by r.issueNo
            """)
    List<RectificationIssue> search(@Param("search") String search);

    @Query("select distinct r.year from RectificationIssue r order by r.year")
    List<Integer> findYears();

    @Query("select r from RectificationIssue r order by r.year, r.issueNo")
    List<RectificationIssue> findAllOrdered();
}
