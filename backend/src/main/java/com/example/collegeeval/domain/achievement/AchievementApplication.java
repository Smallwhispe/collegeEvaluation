package com.example.collegeeval.domain.achievement;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "achievement_application")
@Getter
@Setter
public class AchievementApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, length = 64)
    private String source;

    @Column(nullable = false, length = 64)
    private String category;

    @Column(nullable = false, length = 2048)
    private String description;

    @Column(name = "applied_unit", nullable = false, length = 128)
    private String appliedUnit;

    @Column(nullable = false, length = 1024)
    private String effect;

    @Column(nullable = false)
    private int year;
}
