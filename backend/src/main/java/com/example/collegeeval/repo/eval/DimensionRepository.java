package com.example.collegeeval.repo.eval;

import com.example.collegeeval.domain.eval.Dimension;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DimensionRepository extends JpaRepository<Dimension, Long> {
    Optional<Dimension> findByKey(String key);
    List<Dimension> findAllByOrderBySortOrderAsc();
}
