// src/main/java/com/aurora/auth/dto/SignupResponse.java
package com.aurora.auth.dto;

import java.util.UUID;

public record SignupResponse(
    UUID id,
    String email,
    String status,
    String message
) {}