package com.talenttrack.api.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.talenttrack.api.config.GeminiProperties;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiService {

    private final GeminiProperties geminiProperties;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private boolean isInvalidKey() {
        String key = geminiProperties.getApi().getKey();
        return key == null || key.trim().isEmpty() || key.contains("your_gemini_api_key");
    }

    public List<String> generateInterviewQuestions(String jobDescription, String resumeText) {
        if (isInvalidKey()) {
            throw new RuntimeException(
                    "Gemini API Key is not configured. Please set the GEMINI_API_KEY environment variable or update application.yml.");
        }

        String prompt = String.format(
                "You are a technical interviewer for a software engineering role. " +
                        "Based on the Job Description and Candidate Resume below, generate EXACTLY 5 relevant technical and behavioral interview questions. "
                        +
                        "The questions should challenge the candidate based on their claimed skills and the job requirements.\n\n"
                        +
                        "Job Description:\n%s\n\n" +
                        "Candidate Resume:\n%s\n\n" +
                        "Return the output strictly as a JSON array of strings, e.g., [\"Question 1\", \"Question 2\"]. "
                        +
                        "Do not include any markdown formatting (like ```json), just the raw JSON array.",
                jobDescription, resumeText);

        try {
            String jsonResponse = callGemini(prompt);
            return objectMapper.readValue(jsonResponse, new TypeReference<List<String>>() {
            });
        } catch (Exception e) {
            log.error("Failed to generate questions. Raw response might be invalid JSON.", e);
            throw new RuntimeException("Failed to generate interview questions. Please check server logs.");
        }
    }

    public Map<String, Object> evaluateAnswer(String question, String answer) {
        if (isInvalidKey()) {
            throw new RuntimeException("Gemini API Key is not configured.");
        }

        String prompt = String.format(
                "You are a technical interviewer. A candidate gave the following answer to the question: \"%s\"\n\n" +
                        "Candidate Answer: \"%s\"\n\n" +
                        "Rate this answer on a scale of 1-10 and provide brief constructive feedback (max 2 sentences). "
                        +
                        "Return the response strictly as a JSON object with keys 'score' (integer) and 'feedback' (string). "
                        +
                        "Do not include any markdown formatting, just the raw JSON object.",
                question, answer);

        try {
            String jsonResponse = callGemini(prompt);
            return objectMapper.readValue(jsonResponse, new TypeReference<Map<String, Object>>() {
            });
        } catch (Exception e) {
            log.error("Failed to evaluate answer.", e);
            throw new RuntimeException("Failed to evaluate answer.");
        }
    }

    private String callGemini(String prompt) {
        try {
            GeminiRequest request = new GeminiRequest(
                    List.of(new Content(List.of(new Part(prompt)))));

            String apiKey = geminiProperties.getApi().getKey();
            String apiUrl = geminiProperties.getApi().getUrl();
            String url = apiUrl + "?key=" + apiKey;

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<GeminiRequest> entity = new HttpEntity<>(request, headers);

            try {
                GeminiResponse response = restTemplate.postForObject(url, entity, GeminiResponse.class);
                if (response != null && response.getCandidates() != null && !response.getCandidates().isEmpty()) {
                    String text = response.getCandidates().get(0).getContent().getParts().get(0).getText();
                    return cleanJson(text);
                }
            } catch (org.springframework.web.client.HttpClientErrorException e) {
                log.error("Gemini API Error: {} - {}", e.getStatusCode(), e.getResponseBodyAsString());
                throw new RuntimeException(
                        "Gemini API returned " + e.getStatusCode() + ": " + e.getResponseBodyAsString());
            }

        } catch (Exception e) {
            log.error("Error calling Gemini API", e);
            throw new RuntimeException("Error communicating with AI service: " + e.getMessage());
        }
        return "[]";
    }

    private String cleanJson(String text) {
        if (text == null)
            return "[]";
        text = text.trim();
        // Remove markdown code blocks if present
        text = text.replace("```json", "").replace("```", "");

        // Find the first [ or { and last ] or }
        int arrayStart = text.indexOf("[");
        int objectStart = text.indexOf("{");
        int arrayEnd = text.lastIndexOf("]");
        int objectEnd = text.lastIndexOf("}");

        // If it looks like an array and (no object or array is outside object)
        if (arrayStart != -1 && arrayEnd != -1 && (objectStart == -1 || arrayStart < objectStart)) {
            return text.substring(arrayStart, arrayEnd + 1);
        }
        // If it looks like an object
        if (objectStart != -1 && objectEnd != -1) {
            return text.substring(objectStart, objectEnd + 1);
        }

        return text.trim();
    }

    // --- Inner DTO Classes ---

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GeminiRequest {
        private List<Content> contents;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class Content {
        private List<Part> parts;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class Part {
        private String text;
    }

    @Data
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class GeminiResponse {
        private List<Candidate> candidates;
    }

    @Data
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class Candidate {
        private Content content;
    }
}
