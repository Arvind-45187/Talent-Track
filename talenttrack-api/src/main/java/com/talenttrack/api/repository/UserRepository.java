package com.talenttrack.api.repository;

import com.talenttrack.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    Boolean existsByUsername(String username);

    Boolean existsByEmail(String email);

    long countByRole(User.Role role);

    java.util.List<User> findByRole(User.Role role);
}
