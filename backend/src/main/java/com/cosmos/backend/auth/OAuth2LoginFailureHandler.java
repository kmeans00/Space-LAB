package com.cosmos.backend.auth;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;
import java.io.IOException;

/*
 소셜 로그인 실패 시 동작하는 핸들러 - 바로 다시 로그인 페이지로 던짐
 */
@Slf4j
@Component
public class OAuth2LoginFailureHandler implements AuthenticationFailureHandler {

    @Override
    public void onAuthenticationFailure(
            HttpServletRequest request,
            HttpServletResponse response,
            org.springframework.security.core.AuthenticationException exception
    ) throws IOException {

        log.warn("소셜 로그인 실패: {}", exception.getMessage());

        // 로그인 페이지로 리다이렉트
        response.sendRedirect("http://192.168.0.169:8080/login");
    }
}
