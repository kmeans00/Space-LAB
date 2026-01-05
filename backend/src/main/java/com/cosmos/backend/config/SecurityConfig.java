//package com.cosmos.backend.config;
//
//import com.cosmos.backend.auth.CustomOAuth2UserService;
//import com.cosmos.backend.auth.OAuth2LoginSuccessHandler;
//import com.cosmos.backend.auth.OAuth2LoginFailureHandler;
//import lombok.RequiredArgsConstructor;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.security.config.annotation.web.builders.HttpSecurity;
//import org.springframework.security.web.SecurityFilterChain;
//import org.springframework.web.cors.CorsConfiguration;
//import org.springframework.web.cors.CorsConfigurationSource;
//import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
//
//import jakarta.servlet.http.HttpServletResponse;
//import java.util.List;
//
//@Configuration
//@RequiredArgsConstructor
//public class SecurityConfig {
//
//    private final CustomOAuth2UserService customOAuth2UserService;
//    private final OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler;
//    private final OAuth2LoginFailureHandler oAuth2LoginFailureHandler;
//
//    @Bean
//    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
//        http
//                // CSRF 비활성화 - SPA 연동 시 일반적으로 사용
//                .csrf(csrf -> csrf.disable())
//
//                // CORS 설정 적용
//                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
//
//                // 인가 설정
//                .authorizeHttpRequests(auth -> auth
//                        // 인증 없이 접근 가능한 경로
//                        .requestMatchers("/api/**", "/oauth2/**", "/login", "/error", "/logout", "/uploads/**" ).permitAll()
//                        // 나머지 경로는 인증 필요
//                        .anyRequest().authenticated())
//
//                // OAuth2 로그인 설정
//                .oauth2Login(oauth2 -> oauth2
//                        // 로그인 경로 (프론트에서 버튼 누르면 여기로 이동)
//                        .loginPage("/oauth2/authorization/google") // 또는 /kakao, /naver 등
//                        .userInfoEndpoint(userInfo -> userInfo
//                                // 사용자 정보를 처리하는 서비스
//                                .userService(customOAuth2UserService)
//                        )
//                        // 로그인 성공 시 동작하는 핸들러
//                        .successHandler(oAuth2LoginSuccessHandler)
//                        // 로그인 실패 시 동작하는 핸들러
//                        .failureHandler(oAuth2LoginFailureHandler)
//                )
//
//                // 로그아웃 설정
//                .logout(logout -> logout
//                        .logoutUrl("/logout")              // 로그아웃 요청 URL
//                        .logoutSuccessHandler((request, response, authentication) -> {
//                            // ✅ fetch 요청 대응용 CORS-safe 200 OK 반환
//                            response.setStatus(HttpServletResponse.SC_OK);
//                        })
//                        .invalidateHttpSession(true)       // 세션 무효화
//                        .deleteCookies("JSESSIONID")       // 세션 쿠키 삭제
//                );
//
//        return http.build();
//    }
//
//    // CORS 설정 - 프론트에서 백엔드 API 호출 가능하게 허용
//    @Bean
//    public CorsConfigurationSource corsConfigurationSource() {
//        CorsConfiguration config = new CorsConfiguration();
//        config.setAllowedOrigins(List.of("http://localhost:3000"));  // 프론트
//        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
//        config.setAllowedHeaders(List.of("*"));
//        config.setAllowCredentials(true);    // 쿠키 포함 허용 - 세션 기반 인증 시 필요
//
//        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
//        source.registerCorsConfiguration("/**", config);
//        return source;
//    }
//}

package com.cosmos.backend.config;

import com.cosmos.backend.auth.CustomOAuth2UserService;
import com.cosmos.backend.auth.OAuth2LoginSuccessHandler;
import com.cosmos.backend.auth.OAuth2LoginFailureHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class SecurityConfig {
    private final CustomOAuth2UserService customOAuth2UserService;
    private final OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler;
    private final OAuth2LoginFailureHandler oAuth2LoginFailureHandler;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http

                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .securityContext(securityContext -> securityContext.requireExplicitSave(false))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/**", "/login", "/error", "/logout", "/uploads/**", "/", "/index.html", "/spacereal/**").permitAll()
                        .anyRequest().permitAll()  // ✅ 인증 없이 모두 허용 (구글 로그인 우회용)
                )
                // OAuth2 로그인 설정
                .oauth2Login(oauth2 -> oauth2
                        // 로그인 경로 (프론트에서 버튼 누르면 여기로 이동)
                        .loginPage("/oauth2/authorization/google") // 또는 /kakao, /naver 등
                        .userInfoEndpoint(userInfo -> userInfo
                                // 사용자 정보를 처리하는 서비스
                                .userService(customOAuth2UserService)
                        )
                        // 로그인 성공 시 동작하는 핸들러
                        .successHandler(oAuth2LoginSuccessHandler)
                        // 로그인 실패 시 동작하는 핸들러
                        .failureHandler(oAuth2LoginFailureHandler)
                )
                .logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessHandler((request, response, authentication) -> {
                            response.setStatus(HttpServletResponse.SC_OK);
                        })
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                );

        return http.build();
    }


    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(
                "http://localhost:8080",
                "http://192.168.0.169:8080"
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
