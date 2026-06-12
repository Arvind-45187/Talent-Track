package com.talenttrack.api.repository;

import com.talenttrack.api.model.JobApplication;
import com.talenttrack.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByCandidate(User candidate);

    List<JobApplication> findByJob_Recruiter(User recruiter);

    List<JobApplication> findByJob_Id(Long jobId);
}
