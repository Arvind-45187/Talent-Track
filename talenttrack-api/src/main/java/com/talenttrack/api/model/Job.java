package com.talenttrack.api.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Entity
@Table(name = "jobs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Job {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(length = 2000)
    private String description;

    @ElementCollection
    private List<String> requiredSkills;

    @ManyToOne
    @JoinColumn(name = "recruiter_id")
    private User recruiter;

    private String experienceRequired;
    private String jobType; // Full-time, Remote, etc.
    private String minQualification;

    private String company;
    private String location;
    private String salary;
}
