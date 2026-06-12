package com.talenttrack.api.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "candidates")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Candidate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String resumeUrl;

    @Enumerated(EnumType.STRING)
    private Status status;

    private String currentJobTitle;
    private String experience;

    @ElementCollection
    private java.util.List<String> skills;

    @Column(length = 10000)
    private String resumeContent;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum Status {
        APPLIED,
        SCREENING,
        INTERVIEW,
        OFFERED,
        HIRED,
        REJECTED
    }
}
