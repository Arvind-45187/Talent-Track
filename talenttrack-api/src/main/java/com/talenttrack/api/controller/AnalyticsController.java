package com.talenttrack.api.controller;

import com.talenttrack.api.repository.JobApplicationRepository;
import com.talenttrack.api.repository.JobRepository;
import com.talenttrack.api.repository.UserRepository;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;

    @Data
    @Builder
    public static class AdminAnalytics {
        private long totalJobs;
        private long totalCandidates;
        private long totalRecruiters;
        private Map<String, Long> applicationStatusDistribution;
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminAnalytics getAdminAnalytics() {
        return AdminAnalytics.builder()
                .totalJobs(jobRepository.count())
                .totalCandidates(userRepository.countByRole(com.talenttrack.api.model.User.Role.ROLE_CANDIDATE))
                .totalRecruiters(userRepository.countByRole(com.talenttrack.api.model.User.Role.ROLE_RECRUITER))
                .applicationStatusDistribution(applicationRepository.findAll().stream()
                        .collect(Collectors.groupingBy(app -> app.getStatus().name(), Collectors.counting())))
                .build();
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public List<com.talenttrack.api.model.User> getAllUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public Map<String, Long> getRecruiterAnalytics() {
        // Mocked aggregation for recruiter's jobs
        return applicationRepository.findAll().stream()
                .collect(Collectors.groupingBy(app -> app.getStatus().name(), Collectors.counting()));
    }
}
