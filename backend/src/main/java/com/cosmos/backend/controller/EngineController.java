package com.cosmos.backend.controller;

import com.cosmos.backend.domain.Engine;
import com.cosmos.backend.domain.Rocket;
import com.cosmos.backend.mapper.EngineMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/engine")
public class EngineController {

    private final EngineMapper engineMapper;

    @GetMapping("/result")
    public ResponseEntity<Engine> getEngineResult(@RequestParam("path") String path) {
        Engine engine = engineMapper.selectEngineByFilePath(path);
        if (engine == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(engine);
    }

    @GetMapping("/session")
    public ResponseEntity<?> getEngineFromSession(HttpServletRequest request) {
        String simId = (String) request.getSession().getAttribute("simId");

        if (simId == null) {
            return ResponseEntity.badRequest().body("세션에 simId가 없습니다.");
        }

        // 인스턴스 메서드 호출로 변경
        Engine engine = engineMapper.selectEngineBySimId(simId);
        if (engine == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("해당 simId의 엔진 데이터가 없습니다.");
        }

        return ResponseEntity.ok(engine);
    }

    @GetMapping("/session2")
    public ResponseEntity<?> getEngineFromSession(@RequestParam("simId") String simId) {
        if (simId == null || simId.isEmpty()) {
            return ResponseEntity.badRequest().body("simId가 요청에 없습니다.");
        }

        Engine engine = engineMapper.selectEngineBySimId(simId);
        if (engine == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("해당 simId의 엔진 데이터가 없습니다.");
        }

        return ResponseEntity.ok(engine);
    }

}
