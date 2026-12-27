// src/main/java/com/aurora/auth/service/AuthService.java
package com.aurora.auth.service;

import com.aurora.auth.dto.SignupRequest;
import com.aurora.auth.dto.SignupResponse;
import com.aurora.auth.entity.User;
import com.aurora.auth.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public SignupResponse signup(SignupRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 가입된 이메일입니다.");
        }

        User user = new User();
        user.setName(req.name().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setAgreeTerms(req.agreeTerms());
        user.setAgreePrivacy(req.agreePrivacy());
        user.setAgreeMarketing(req.agreeMarketing());
        user.setEmailVerified(false);

        try {
            User saved = userRepository.saveAndFlush(user);
            return new SignupResponse(
                saved.getId(),
                saved.getEmail(),
                saved.getStatus(),
                "인증 메일을 발송했습니다."
            );
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "이미 가입된 이메일입니다.");
        }
    }
}