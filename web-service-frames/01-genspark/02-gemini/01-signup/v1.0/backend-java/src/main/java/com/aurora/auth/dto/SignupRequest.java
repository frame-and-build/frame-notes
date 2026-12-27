// src/main/java/com/aurora/auth/dto/SignupRequest.java
package com.aurora.auth.dto;

import jakarta.validation.constraints.*;

public record SignupRequest(
    @NotBlank(message = "이름을 입력해 주세요.")
    @Size(min = 2, max = 30, message = "이름은 2자 이상 30자 이하로 입력해 주세요.")
    String name,

    @NotBlank(message = "이메일을 입력해 주세요.")
    @Email(message = "이메일 형식이 올바르지 않습니다.")
    @Size(max = 255)
    String email,

    @NotBlank(message = "비밀번호를 입력해 주세요.")
    @Size(min = 8, max = 128, message = "비밀번호는 8자 이상 입력해 주세요.")
    @Pattern(
        regexp = "^(?=.*[A-Za-z])(?=.*\\d)(?=.*[^A-Za-z0-9]).+$",
        message = "영문·숫자와 특수문자를 조합해 주세요."
    )
    String password,

    @AssertTrue(message = "이용약관에 동의해 주세요.")
    boolean agreeTerms,

    @AssertTrue(message = "개인정보 수집·이용에 동의해 주세요.")
    boolean agreePrivacy,

    boolean agreeMarketing
) {}