package com.talenttrack.api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendStatusUpdateEmail(String to, String candidateName, String jobTitle, String company, String status) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("talenttrack-noreply@example.com");
        message.setTo(to);
        message.setSubject("Application Update: " + jobTitle + " at " + company);

        String content = String.format(
                "Hello %s,\n\n" +
                        "We wanted to update you on your application for the %s position at %s.\n\n" +
                        "Your application status has been updated to: %s.\n\n" +
                        "Best regards,\n" +
                        "The %s Hiring Team",
                candidateName, jobTitle, company, status, company);

        message.setText(content);

        try {
            mailSender.send(message);
            System.out.println("Email sent successfully to " + to);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
            // In a real app, you might want to log this or retry
        }
    }

    public void sendCustomEmail(String to, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("talenttrack-noreply@example.com");
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);

        try {
            mailSender.send(message);
            System.out.println("Custom email sent successfully to " + to);
        } catch (Exception e) {
            System.err.println("Failed to send custom email to " + to + ": " + e.getMessage());
            throw new RuntimeException("Failed to send email", e);
        }
    }
}
