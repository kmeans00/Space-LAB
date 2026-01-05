package com.cosmos.backend.controller;

import com.cosmos.backend.domain.Rocket;
import com.cosmos.backend.domain.User;
import com.cosmos.backend.engine.PhysicsEngine;
import com.cosmos.backend.mapper.RocketMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;
import java.sql.Date;
import java.time.LocalDate;

import java.util.UUID;

/**
 * RocketController
 * - 로켓 시뮬레이션 API
 * - 프론트엔드에서 로켓 데이터 입력 → 시뮬레이션 실행 → JSON 경로 반환
 */
@RestController
@RequestMapping("/api/rocket")
@RequiredArgsConstructor
public class RocketController {

    private final PhysicsEngine physicsEngine; // 엔진 의존성 주입
    private final RocketMapper rocketMapper;


    /**
     * 로켓 발사 시뮬레이션 실행 API
     *
     * @param rocket 클라이언트에서 입력받은 Rocket 객체 (JSON body)
     * @return JSON 파일 경로 반환
     */
    @PostMapping("/simulate")
    public ResponseEntity<?> simulate(@RequestBody Rocket rocket, HttpServletRequest request) {
        try {
            User loginUser = (User) request.getSession().getAttribute("user");
            if (loginUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("로그인 정보가 없습니다.");
            }

            // ✅ 사용자 ID 세팅
            rocket.setUserIdRocket(loginUser.getUserId());

            // ✅ simId 생성 및 저장
            String simId = UUID.randomUUID().toString();
            rocket.setSimId(simId);
            request.getSession().setAttribute("simId", simId); // ✅ 세션에 저장

            rocket.setLcDt(Date.valueOf(LocalDate.now()));

            // 물리엔진 실행 → JSON 저장 + DB 저장
            String jsonFileUrl = String.valueOf(physicsEngine.simulateAndSave(rocket, 0.1, simId, null));

            // 프론트에 JSON 경로 반환
            return ResponseEntity.ok(jsonFileUrl);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }


    @GetMapping("/session")
    public ResponseEntity<?> getRocketFromSession(HttpServletRequest request) {
        String simId = (String) request.getSession().getAttribute("simId");

        if (simId == null) {
            return ResponseEntity.badRequest().body("세션에 simId가 없습니다.");
        }

        Rocket rocket = rocketMapper.selectRocketBySimId(simId);
        if (rocket == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("해당 simId의 로켓 데이터가 없습니다.");
        }

        return ResponseEntity.ok(rocket);
    }

    @GetMapping("/session2")
    public ResponseEntity<?> getRocketFromSession2(@RequestParam("simId") String simId) {
        if (simId == null || simId.isEmpty()) {
            return ResponseEntity.badRequest().body("simId가 요청에 없습니다.");
        }

        Rocket rocket = rocketMapper.selectRocketBySimId(simId);
        if (rocket == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("해당 simId의 로켓 데이터가 없습니다.");
        }

        return ResponseEntity.ok(rocket);
    }

}