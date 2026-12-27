// src/main/java/com/aurora/auth/repository/UserRepository.java
package com.aurora.auth.repository;

import com.aurora.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    boolean existsByEmailIgnoreCase(String email);
}