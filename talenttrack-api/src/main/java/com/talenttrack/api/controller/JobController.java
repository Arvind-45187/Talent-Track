package com.talenttrack.api.controller;

import com.talenttrack.api.model.Job;
import com.talenttrack.api.repository.JobRepository;
import lombok.Builder;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/jobs")
public class JobController {

    @Autowired
    JobRepository jobRepository;

    @GetMapping
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    @Autowired
    com.talenttrack.api.repository.UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('RECRUITER')")
    public Job createJob(@RequestBody Job job) {
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication().getName();
        com.talenttrack.api.model.User currentUser = userRepository.findByUsername(username).orElseThrow();
        job.setRecruiter(currentUser);
        return jobRepository.save(job);
    }

    @PostMapping("/match")
    public List<JobMatchResponse> matchJobs(@RequestBody List<String> candidateSkills) {
        List<Job> allJobs = jobRepository.findAll();

        return allJobs.stream().map(job -> {
            long matches = job.getRequiredSkills().stream()
                    .filter(skill -> candidateSkills.stream()
                            .anyMatch(candSkill -> candSkill.equalsIgnoreCase(skill)))
                    .count();

            double percentage = 0;
            if (!job.getRequiredSkills().isEmpty()) {
                percentage = (double) matches / job.getRequiredSkills().size() * 100;
            }

            return JobMatchResponse.builder()
                    .job(job)
                    .matchPercentage((int) percentage)
                    .build();
        })
                .filter(response -> response.getMatchPercentage() > 0)
                .sorted((a, b) -> b.getMatchPercentage() - a.getMatchPercentage())
                .collect(Collectors.toList());
    }

    @Data
    @Builder
    public static class JobMatchResponse {
        private Job job;
        private int matchPercentage;
    }
}
