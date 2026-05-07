package com.example.collegeeval.repo.eval;

import com.example.collegeeval.domain.eval.College;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CollegeRepository extends JpaRepository<College, Long> {
    Optional<College> findByCode(String code);
}
