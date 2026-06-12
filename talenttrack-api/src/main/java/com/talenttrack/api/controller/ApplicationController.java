package com.talenttrack.api.controller;

import com.talenttrack.api.model.*;
import com.talenttrack.api.repository.*;
import com.talenttrack.api.service.EmailService;
import com.talenttrack.api.service.IntelligenceService;
import com.talenttrack.api.service.ResumeParserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final JobApplicationRepository applicationRepository;
    private final ApplicationStatusHistoryRepository historyRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ResumeParserService resumeParser;
    private final IntelligenceService intelligenceService;
    private final EmailService emailService;

    @PostMapping("/apply/{jobId}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<?> applyForJob(@PathVariable Long jobId, @RequestParam("resume") MultipartFile resume)
            throws IOException {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User candidate = userRepository.findByUsername(username).orElseThrow();
        Job job = jobRepository.findById(jobId).orElseThrow();

        String resumeText = resumeParser.extractText(resume);
        List<String> extractedSkills = resumeParser.extractSkills(resumeText);

        IntelligenceService.ScoreResult result = intelligenceService.calculateScore(resumeText, extractedSkills, job,
                candidate);

        JobApplication application = JobApplication.builder()
                .candidate(candidate)
                .job(job)
                .resumeContent(resumeText)
                .matchPercentage(result.getMatchPercentage())
                .experienceMatchPercentage(result.getExperienceMatchPercentage())
                .profileCompletenessPercentage(result.getProfileCompletenessPercentage())
                .strengthScore(result.getStrengthScore())
                .matchedSkills(String.join(", ", result.getMatchedSkills()))
                .missingSkills(String.join(", ", result.getMissingSkills()))
                .candidateFeedback(result.getExplanation() + " " + result.getCareerGuidance())
                .status(JobApplication.ApplicationStatus.APPLIED)
                .build();

        JobApplication saved = applicationRepository.save(application);

        // Initial history record
        historyRepository.save(ApplicationStatusHistory.builder()
                .application(saved)
                .newStatus(JobApplication.ApplicationStatus.APPLIED)
                .changedBy("System")
                .comment("Initial application via intelligence resume upload")
                .build());

        return ResponseEntity.ok(saved);
    }

    @GetMapping("/my-applications")
    @PreAuthorize("hasRole('CANDIDATE')")
    public List<JobApplication> getMyApplications() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User candidate = userRepository.findByUsername(username).orElseThrow();
        return applicationRepository.findByCandidate(candidate);
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public List<JobApplication> getApplicationsForJob(@PathVariable Long jobId) {
        return applicationRepository.findByJob_Id(jobId);
    }

    @PatchMapping("/{applicationId}/status")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public ResponseEntity<?> updateStatus(@PathVariable Long applicationId,
            @RequestParam JobApplication.ApplicationStatus status,
            @RequestParam(required = false) String comment,
            @RequestParam(required = false) String internalNotes) {
        JobApplication application = applicationRepository.findById(applicationId).orElseThrow();
        JobApplication.ApplicationStatus oldStatus = application.getStatus();

        application.setStatus(status);
        if (internalNotes != null) {
            application.setInternalNotes(internalNotes);
        }
        JobApplication updated = applicationRepository.save(application);

        String changedBy = SecurityContextHolder.getContext().getAuthentication().getName();

        historyRepository.save(ApplicationStatusHistory.builder()
                .application(updated)
                .oldStatus(oldStatus)
                .newStatus(status)
                .changedBy(changedBy)
                .comment(comment)
                .build());

        // Automated Email Notification
        emailService.sendStatusUpdateEmail(
                application.getCandidate().getEmail(),
                application.getCandidate().getUsername(),
                application.getJob().getTitle(),
                application.getJob().getCompany(),
                status.name());

        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{applicationId}/history")
    public List<ApplicationStatusHistory> getHistory(@PathVariable Long applicationId) {
        return historyRepository.findByApplicationIdOrderByChangedAtDesc(applicationId);
    }

    @PostMapping("/{applicationId}/email")
    @PreAuthorize("hasAnyRole('RECRUITER', 'ADMIN')")
    public ResponseEntity<?> sendEmailToCandidate(@PathVariable Long applicationId,
            @RequestBody EmailRequest emailRequest) {
        JobApplication application = applicationRepository.findById(applicationId).orElseThrow();
        String candidateEmail = application.getCandidate().getEmail();

        emailService.sendCustomEmail(candidateEmail, emailRequest.getSubject(), emailRequest.getBody());

        String changedBy = SecurityContextHolder.getContext().getAuthentication().getName();
        historyRepository.save(ApplicationStatusHistory.builder()
                .application(application)
                .oldStatus(application.getStatus())
                .newStatus(application.getStatus())
                .changedBy(changedBy)
                .comment("Custom Email Sent: " + emailRequest.getSubject())
                .build());

        return ResponseEntity.ok().build();
    }

    @lombok.Data
    public static class EmailRequest {
        private String subject;
        private String body;
    }
}
