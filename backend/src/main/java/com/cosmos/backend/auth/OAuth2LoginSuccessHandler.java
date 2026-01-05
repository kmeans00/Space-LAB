package com.cosmos.backend.auth;

import com.cosmos.backend.domain.User;
import com.cosmos.backend.mapper.UserMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/*
 소셜 로그인 성공 시 동작하는 핸들러
 - 구글/네이버/카카오 로그인 후 사용자 정보를 받아옴
 - DB에 사용자 존재 여부 확인 - 없으면 자동 회원가입, 있으면 바로 로그인 처리
 - SecurityContext에 인증정보 등록
 - 세션에 사용자 정보 저장
 */
@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    // MyBatis UserMapper - DB 접근
    private final UserMapper userMapper;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        // OAuth2 인증된 사용자 정보 가져오기
        OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();

        // 소셜 로그인 플랫폼 이름 (google, naver, kakao)
        String userProvider = ((OAuth2AuthenticationToken) authentication).getAuthorizedClientRegistrationId();

        // 공통 attribute에서 사용자 식별자(id), 이메일, 이름(nickname) 추출
        String userId = oauth2User.getAttribute("userId").toString();      // 소셜 플랫폼 고유 ID
        String userEmail = oauth2User.getAttribute("userEmail");           // 소셜 플랫폼에 가입된 이메일
        String userName = oauth2User.getAttribute("userName");             // 소셜 플랫폼에 등록된 이름
        String userProfile = oauth2User.getAttribute("userProfile");       // 소셜 플랫폼에 등록된 프로필 이미지

        System.out.printf("소셜 로그인: id=%s, provider=%s, email=%s, name=%s%n",
                userId, userProvider, userEmail, userName);

        // DB에 사용자 존재하는지 확인 (user_id + user_provider)
        User user = userMapper.findByUserId(userId, userProvider);

        // 사용자 정보가 없을 경우 - 자동 가입 처리
        if (user == null) {
            User newUser = new User();
            newUser.setUserId(userId);                   // 고유 ID
            newUser.setUserEmail(userEmail);             // 이메일
            newUser.setUserName(userName);               // 닉네임 (소셜 이름)
            newUser.setUserProvider(userProvider);       // 플랫폼 (google/naver/kakao)
            newUser.setUserStatus(1);                    // 기본 상태 1
            newUser.setUserProfile(userProfile);         // 프로필 이미지

            userMapper.insertUser(newUser);              // DB에 INSERT
            System.out.println("신규 사용자 자동 가입 완료");

            user = userMapper.findByUserId(userId, userProvider); // 다시 user 조회
        }

        // 탈퇴한 사용자일 경우: 30일 이내면 로그인 차단
        if (user.getUserStatus() == 0) {
            String deletedAtStr = user.getUserDeletedAt();
            if (deletedAtStr != null && !deletedAtStr.isEmpty()) {
                try {
                    LocalDateTime deletedAt = LocalDateTime.parse(deletedAtStr, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
                    if (deletedAt.plusDays(30).isAfter(LocalDateTime.now())) {
                        System.out.println("탈퇴한 유저 로그인 시도 차단됨");

                        // 세션 초기화
                        request.getSession().invalidate();

                        // 로그인 페이지로 리다이렉트 + 에러 메시지 파라미터 전달
                        response.sendRedirect("http://localhost:3000/login?error=deleted");
                        return; // 이후 로그인 로직 수행하지 않음
                    }
                } catch (Exception e) {
                    System.out.println("user_deleted_at 파싱 실패: " + deletedAtStr);
                }
            }
        }

        // 인증 객체 생성 - SecurityContextHolder에 저장
        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(user, null, List.of());

        SecurityContextHolder.getContext().setAuthentication(authToken);

        // 세션에 사용자 정보 저장
        request.getSession().setAttribute("user", user);
        request.getSession().setAttribute("SPRING_SECURITY_CONTEXT", SecurityContextHolder.getContext());

        // 메인 페이지로 리다이렉트 - 프론트로 던져줘야 함
        response.sendRedirect("http://192.168.0.169:8080/main");
    }
}