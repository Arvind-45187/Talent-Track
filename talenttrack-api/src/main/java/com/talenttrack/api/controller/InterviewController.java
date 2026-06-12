package com.talenttrack.api.controller;

import com.talenttrack.api.model.Job;
import com.talenttrack.api.repository.JobRepository;
import com.talenttrack.api.service.GeminiService;
import com.talenttrack.api.service.ResumeParserService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
public class InterviewController {

    private final GeminiService geminiService;
    private final JobRepository jobRepository;
    private final ResumeParserService resumeParserService;

    @PostMapping("/generate")
    public ResponseEntity<List<String>> generateQuestions(
            @RequestParam(required = false) Long jobId,
            @RequestParam(required = false) String jobDescription,
            @RequestParam(required = false) MultipartFile resume,
            @RequestParam(required = false) String resumeText) throws IOException {

        String finalJobDesc = jobDescription;
        if (jobId != null) {
            Job job = jobRepository.findById(jobId).orElse(null);
            if (job != null) {
                finalJobDesc = job.getDescription() + " Required Skills: " + String.join(", ", job.getRequiredSkills());
            }
        }

        String finalResumeText = resumeText;
        if (resume != null && !resume.isEmpty()) {
            finalResumeText = resumeParserService.extractText(resume);
        }

        if (finalJobDesc == null || finalResumeText == null) {
            return ResponseEntity.badRequest().build();
        }

        List<String> questions = geminiService.generateInterviewQuestions(finalJobDesc, finalResumeText);
        return ResponseEntity.ok(questions);
    }

    @PostMapping("/evaluate")
    public ResponseEntity<Map<String, Object>> evaluateAnswer(@RequestBody EvaluationRequest request) {
        Map<String, Object> evaluation = geminiService.evaluateAnswer(request.getQuestion(), request.getAnswer());
        return ResponseEntity.ok(evaluation);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<String> handleException(Exception ex) {
        return ResponseEntity.status(500).body("Error: " + ex.getMessage());
    }

    @Data
    public static class EvaluationRequest {
        private String question;
        private String answer;
    }
}
