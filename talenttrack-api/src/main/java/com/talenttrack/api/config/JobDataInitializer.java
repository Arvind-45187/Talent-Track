package com.talenttrack.api.config;

import com.talenttrack.api.model.Job;
import com.talenttrack.api.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
public class JobDataInitializer implements CommandLineRunner {

    @Autowired
    JobRepository jobRepository;

    @Override
    public void run(String... args) throws Exception {
        if (jobRepository.count() == 0) {
            jobRepository.save(Job.builder()
                    .title("Frontend Developer")
                    .company("TechCorp")
                    .location("Remote")
                    .jobType("Remote")
                    .experienceRequired("3+ Years")
                    .minQualification("Bachelor's in CS")
                    .description("Looking for an expert in React and Tailwind CSS.")
                    .requiredSkills(Arrays.asList("React", "Tailwind CSS", "JavaScript", "HTML", "CSS"))
                    .salary("$80k - $120k")
                    .build());

            jobRepository.save(Job.builder()
                    .title("Backend Engineer")
                    .company("DataSystems")
                    .location("New York, NY")
                    .jobType("Full-time")
                    .experienceRequired("5+ Years")
                    .minQualification("Master's in CS/IT")
                    .description("Java expert needed for our core microservices.")
                    .requiredSkills(Arrays.asList("Java", "Spring Boot", "PostgreSQL", "Docker", "REST API"))
                    .salary("$100k - $150k")
                    .build());

            jobRepository.save(Job.builder()
                    .title("Full Stack Developer")
                    .company("CloudNet")
                    .location("Austin, TX")
                    .jobType("Hybrid")
                    .experienceRequired("2-4 Years")
                    .minQualification("Bachelor's Degree")
                    .description("Exciting opportunity to build end-to-end cloud solutions.")
                    .requiredSkills(Arrays.asList("React", "Java", "Spring Boot", "AWS", "SQL"))
                    .salary("$90k - $140k")
                    .build());

            System.out.println("Sample jobs seeded for ATS demo.");
        }
    }
}
