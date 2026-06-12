package com.talenttrack.api.service;

import org.apache.tika.Tika;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class ResumeParserService {

    private final Tika tika = new Tika();

    // Controlled skill dictionary
    private final Set<String> skillDictionary = new HashSet<>(Arrays.asList(
            "Java", "Spring Boot", "Hibernate", "React", "Angular", "Vue", "JavaScript", "TypeScript",
            "Python", "Django", "Flask", "PostgreSQL", "MySQL", "MongoDB", "AWS", "Azure", "Docker",
            "Kubernetes", "Git", "C++", "C#", "SQL", "Tailwind CSS", "HTML", "CSS", "Microservices",
            "REST API", "Android", "iOS", "Flutter"));

    public String extractText(MultipartFile file) throws IOException {
        try {
            return tika.parseToString(file.getInputStream());
        } catch (Exception e) {
            throw new IOException("Failed to parse PDF", e);
        }
    }

    public Map<String, String> extractSections(String text) {
        Map<String, String> sections = new HashMap<>();
        String[] sectionHeaders = { "Skills", "Experience", "Education", "Projects", "Summary" };

        String currentSection = "Intro";
        StringBuilder content = new StringBuilder();

        for (String line : text.split("\\n")) {
            boolean foundHeader = false;
            for (String header : sectionHeaders) {
                if (line.trim().equalsIgnoreCase(header)
                        || line.trim().toUpperCase().contains(header.toUpperCase() + ":")) {
                    sections.put(currentSection, content.toString().trim());
                    currentSection = header;
                    content = new StringBuilder();
                    foundHeader = true;
                    break;
                }
            }
            if (!foundHeader) {
                content.append(line).append(" ");
            }
        }
        sections.put(currentSection, content.toString().trim());
        return sections;
    }

    public List<String> extractSkills(String text) {
        String cleanText = cleanTextForSkillMatching(text);
        return skillDictionary.stream()
                .filter(skill -> {
                    // Use word boundaries to avoid partial matches (e.g., "Java" in "Javascript")
                    Pattern p = Pattern.compile("\\b" + Pattern.quote(skill.toLowerCase()) + "\\b");
                    return p.matcher(cleanText).find();
                })
                .collect(Collectors.toList());
    }

    private String cleanTextForSkillMatching(String text) {
        if (text == null)
            return "";
        return text.toLowerCase().replaceAll("[^a-z0-9+#\\s]", " ");
    }

    public String cleanText(String text) {
        if (text == null)
            return "";
        return text.replaceAll("[\\n\\r\\t]", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }
}
