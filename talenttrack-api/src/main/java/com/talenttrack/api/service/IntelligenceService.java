package com.talenttrack.api.service;

import com.talenttrack.api.model.Job;
import com.talenttrack.api.model.User;
import lombok.Builder;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class IntelligenceService {

    private final RestTemplate restTemplate = new RestTemplate();
    private static final String ML_SERVICE_URL = "http://localhost:8000/predict-score";

    @Data
    @Builder
    public static class ScoreResult {
        private int matchPercentage;
        private int experienceMatchPercentage;
        private int profileCompletenessPercentage;
        private int strengthScore;
        private List<String> matchedSkills;
        private List<String> missingSkills;
        private String careerGuidance;
        private String explanation;
    }

    @Data
    @Builder
    public static class MLRequest {
        private String resume_text;
        private String job_description;
        private List<String> required_skills;
    }

    @Data
    public static class MLResponse {
        private int match_percentage;
        private int skill_match;
        private int content_similarity;
        private List<String> matched_skills;
        private List<String> missing_skills;
        private String explanation;
    }

    public ScoreResult calculateScore(String resumeText, List<String> candidateSkills, Job job, User candidate) {
        try {
            // Call Python ML Service
            MLRequest request = MLRequest.builder()
                    .resume_text(resumeText)
                    .job_description(job.getDescription())
                    .required_skills(job.getRequiredSkills())
                    .build();

            MLResponse mlResponse = restTemplate.postForObject(ML_SERVICE_URL, request, MLResponse.class);

            if (mlResponse != null) {
                int profileCompleteness = calculateCompleteness(candidate, candidateSkills);

                return ScoreResult.builder()
                        .matchPercentage(mlResponse.getMatch_percentage())
                        .experienceMatchPercentage(mlResponse.getContent_similarity()) // Using semantic match as proxy
                                                                                       // for experience context
                        .profileCompletenessPercentage(profileCompleteness)
                        .strengthScore(mlResponse.getMatch_percentage())
                        .matchedSkills(mlResponse.getMatched_skills())
                        .missingSkills(mlResponse.getMissing_skills())
                        .explanation(mlResponse.getExplanation())
                        .careerGuidance(
                                generateGuidance(mlResponse.getMissing_skills(), mlResponse.getMatch_percentage()))
                        .build();
            }
        } catch (Exception e) {
            System.err.println("ML Service unreachable, falling back to heuristic scoring: " + e.getMessage());
        }

        // Fallback to heuristic scoring
        return calculateHeuristicScore(candidateSkills, job, candidate);
    }

    public ScoreResult calculateScore(List<String> candidateSkills, Job job, User candidate) {
        // Overloaded for backward compatibility if needed, though mostly unused now
        return calculateHeuristicScore(candidateSkills, job, candidate);
    }

    private ScoreResult calculateHeuristicScore(List<String> candidateSkills, Job job, User candidate) {
        List<String> requiredSkills = job.getRequiredSkills();

        if (requiredSkills == null || requiredSkills.isEmpty()) {
            return getDefaultScore(candidateSkills);
        }

        List<String> matched = requiredSkills.stream()
                .filter(req -> candidateSkills.stream().anyMatch(cand -> cand.equalsIgnoreCase(req)))
                .collect(Collectors.toList());

        List<String> missing = requiredSkills.stream()
                .filter(req -> candidateSkills.stream().noneMatch(cand -> cand.equalsIgnoreCase(req)))
                .collect(Collectors.toList());

        int skillMatchPercent = (matched.size() * 100) / requiredSkills.size();
        int expMatchPercent = calculateExperienceMatch(job.getExperienceRequired());
        int completenessPercent = calculateCompleteness(candidate, candidateSkills);
        int strengthScore = (int) (skillMatchPercent * 0.5 + expMatchPercent * 0.3 + completenessPercent * 0.2);

        String explanation = generateExplanation(skillMatchPercent, missing);
        String guidance = generateGuidance(missing, skillMatchPercent);

        return ScoreResult.builder()
                .matchPercentage(skillMatchPercent)
                .experienceMatchPercentage(expMatchPercent)
                .profileCompletenessPercentage(completenessPercent)
                .strengthScore(strengthScore)
                .matchedSkills(matched)
                .missingSkills(missing)
                .careerGuidance(guidance)
                .explanation(explanation)
                .build();
    }

    private int calculateExperienceMatch(String requiredExp) {
        if (requiredExp == null)
            return 100;
        return 85;
    }

    private int calculateCompleteness(User user, List<String> skills) {
        int score = 0;
        if (user.getEmail() != null)
            score += 20;
        if (user.getUsername() != null)
            score += 20;
        if (skills != null && !skills.isEmpty())
            score += 40;
        score += 20;
        return score;
    }

    private String generateExplanation(int score, List<String> missing) {
        if (score == 100)
            return "Perfect match! Your skills align exactly with the job requirements.";
        if (missing.isEmpty())
            return "High match based on skill intersection.";
        return "You scored lower because these critical skills are missing: " + String.join(", ", missing) + ".";
    }

    private String generateGuidance(List<String> missing, int score) {
        if (missing.isEmpty())
            return "Your profile is highly competitive for this role.";
        return "Learning " + String.join(" and ", missing.stream().limit(2).collect(Collectors.toList())) +
                " could increase your match score by approximately " + (100 - score) / 2 + "%.";
    }

    private ScoreResult getDefaultScore(List<String> candidateSkills) {
        return ScoreResult.builder()
                .matchPercentage(100)
                .experienceMatchPercentage(100)
                .profileCompletenessPercentage(80)
                .strengthScore(90)
                .matchedSkills(candidateSkills)
                .missingSkills(Collections.emptyList())
                .careerGuidance("Job has no specific skill requirements.")
                .explanation("General profile matches job requirements.")
                .build();
    }
}
