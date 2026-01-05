package com.cosmos.backend.auth;

import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/*
    소셜 로그인 사용자 정보 가져오는 서비스
    provider별 다른 이름을 공통 key(id, email, name)로 맞춰서 반환
*/

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        // provider(Google, Naver, Kakao)에서 사용자 정보 요청
        OAuth2User oAuth2User = super.loadUser(userRequest);

        // 로그인 요청한 provider 구분
        String registrationId = userRequest.getClientRegistration().getRegistrationId();

        // provider로부터 받은 원본 사용자 정보
        Map<String, Object> originalAttributes = oAuth2User.getAttributes();
        Map<String, Object> attributes = new HashMap<>();    // 사용할 데이터만 담을 Map
        String userIdAttributeName = "userId";      // 기본 id 키

        if ("naver".equals(registrationId)) {
            Map<String, Object> response = (Map<String, Object>) originalAttributes.get("response");
            attributes.put("userId", response.get("id").toString());
            attributes.put("userName", response.get("name").toString());
            attributes.put("userEmail", response.get("email").toString());
            attributes.put("userProvider", registrationId);
            attributes.put("userProfile", response.get("profile_image").toString());  // Naver

        } else if ("kakao".equals(registrationId)) {
            Map<String, Object> kakaoAccount = (Map<String, Object>) originalAttributes.get("kakao_account");
            Map<String, Object> profile = kakaoAccount != null ? (Map<String, Object>) kakaoAccount.get("profile") : null;

            String userId = originalAttributes.get("id").toString();
            String nickname = (profile != null && profile.get("nickname") != null) ? profile.get("nickname").toString() : "카카오 유저";
            String email = (kakaoAccount != null && kakaoAccount.get("email") != null) ? kakaoAccount.get("email").toString() : "unknown@kakao.com";
            String profileImage = (profile != null && profile.get("profile_image_url") != null) ? profile.get("profile_image_url").toString() : "";

            attributes.put("userId", userId);
            attributes.put("userName", nickname);
            attributes.put("userEmail", email);
            attributes.put("userProvider", registrationId);
            attributes.put("userProfile", profileImage);        // Kakao

        } else if ("google".equals(registrationId)) {
            attributes.put("userId", originalAttributes.get("sub").toString());
            attributes.put("userName", originalAttributes.get("name").toString());
            attributes.put("userEmail", originalAttributes.get("email").toString());
            attributes.put("userProvider", registrationId);
            attributes.put("userProfile", originalAttributes.get("picture").toString());  // Google
        }

        // 로그 출력
        System.out.println("provider: " + registrationId);
        System.out.println("attributes: " + attributes);

        // DefaultOAuth2User는 Spring Security가 인증된 사용자 정보로 사용하는 객체
        return new DefaultOAuth2User(
                oAuth2User.getAuthorities(),    // 권한
                attributes,                     // 우리가 가공한 attributes map
                userIdAttributeName             // 사용자 식별 key(id)
        );
    }
}