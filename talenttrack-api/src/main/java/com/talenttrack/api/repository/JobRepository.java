package com.talenttrack.api.repository;

import com.talenttrack.api.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, Long> {
    java.util.List<Job> findByRecruiter(com.talenttrack.api.model.User recruiter);
}
