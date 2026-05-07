package com.example.collegeeval.domain.inspection;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "campus_inspection")
@Getter
@Setter
public class CampusInspection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 64)
    private String campus;

    @Column(name = "inspect_date", nullable = false, length = 32)
    private String inspectDate;

    @Column(nullable = false, length = 1024)
    private String items;

    @Column(nullable = false, length = 2048)
    private String findings;

    @Column(length = 2048)
    private String rectification;

    @Column(nullable = false, length = 8)
    private String status;

    @Column(nullable = false, length = 64)
    private String inspector;
}
