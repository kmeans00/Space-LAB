package com.cosmos.backend.controller;

import com.cosmos.backend.domain.User;
import com.cosmos.backend.mapper.UserMapper;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/user")
public class UserInfoController {

    private final UserMapper userMapper;

    /**
     * 세션에 저장된 사용자 정보를 조회하는 API
     * - 로그인하지 않은 상태일 경우 기본 프로필 정보 반환
     * - 로그인된 경우 사용자 이름, 이메일, 프로필 이미지 경로 반환
     */
    @GetMapping("/info")
    public ResponseEntity<?> getUserInfo(HttpSession session) {
        User user = (User) session.getAttribute("user");

        Map<String, Object> response = new HashMap<>();

        if (user == null) {
            // 세션 만료 또는 비로그인 상태일 때 기본값 제공
            response.put("userId", null);
            response.put("userProfile", "/textures/profile.png");
            return ResponseEntity.ok(response);
        }

        response.put("userId", user.getUserId());
        response.put("userName", user.getUserName());
        response.put("userEmail", user.getUserEmail());

        String userProfile = user.getUserProfile();
        if (userProfile != null && userProfile.startsWith("http")) {
            response.put("userProfile", userProfile);
        } else {
            response.put("userProfile", "/textures/profile.png");
        }

        return ResponseEntity.ok(response);
    }

    /**
     * 회원 탈퇴 처리 API
     * - 세션에 저장된 사용자 ID 기준으로 user_status를 0으로 업데이트
     * - 처리 후 세션을 만료시켜 로그아웃 상태로 전환
     *
     * 요청 경로: POST /api/user/delete
     */
    @PostMapping("/delete")
    public ResponseEntity<String> deleteUser(HttpSession session) {
        User user = (User) session.getAttribute("user");

        if (user == null) {
            // 로그인 상태가 아니면 401 Unauthorized 응답
            return ResponseEntity.ok().build();
        }

        // Mapper를 이용해 user_status = 0 처리
        userMapper.deleteUser(user.getUserId());

        // 세션 종료 (자동 로그아웃)
        session.invalidate();

        return ResponseEntity.ok().build();
    }
}