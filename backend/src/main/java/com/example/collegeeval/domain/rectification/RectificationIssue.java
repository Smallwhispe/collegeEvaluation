package com.example.collegeeval.domain.rectification;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "rectification_issue")
@Getter
@Setter
public class RectificationIssue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "issue_no", nullable = false, length = 32)
    private String issueNo;

    @Column(length = 64)
    private String college;

    @Column(nullable = false, length = 1024)
    private String feedback;

    @Column(nullable = false, length = 2048)
    private String measures;

    @Column(length = 2048)
    private String progress;

    @Column(length = 2048)
    private String results;

    @Column(nullable = false, length = 8)
    private String status;

    @Column(nullable = false)
    private int year;
}
