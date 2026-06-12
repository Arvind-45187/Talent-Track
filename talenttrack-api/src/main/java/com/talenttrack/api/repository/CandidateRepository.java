package com.talenttrack.api.repository;

import com.talenttrack.api.model.Candidate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CandidateRepository extends JpaRepository<Candidate, Long> {
    List<Candidate> findByStatus(Candidate.Status status);

    List<Candidate> findByEmailContaining(String email);
}
