package com.example.collegeeval.repo.achievement;

import com.example.collegeeval.domain.achievement.AchievementApplication;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AchievementApplicationRepository extends JpaRepository<AchievementApplication, Long> {

    @Query("""
            select r from AchievementApplication r
            where (:search is null or :search = ''
                   or r.title like %:search%
                   or r.source like %:search%
                   or r.category like %:search%
                   or r.description like %:search%
                   or r.appliedUnit like %:search%
                   or r.effect like %:search%)
            order by r.year, r.title
            """)
    List<AchievementApplication> search(@Param("search") String search);

    @Query("select r from AchievementApplication r order by r.year, r.title")
    List<AchievementApplication> findAllOrdered();
}
