package com.cosmos.backend.controller;

import com.cosmos.backend.domain.RocketHistoryDto;
import com.cosmos.backend.domain.User;
import com.cosmos.backend.mapper.StatisticsMapper;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/statistics")
public class StatisticsController {

    private final StatisticsMapper statisticsMapper;

    // 일별 발사대별 성공 횟수
    @GetMapping("/lpsuccess/daily")
    public ResponseEntity<List<Map<String, Object>>> getSuccessCountByDay() {
        List<Map<String, Object>> result = statisticsMapper.getSuccessCountByDay();
        return ResponseEntity.ok(result);
    }

    // 주별 발사대별 성공 횟수
    @GetMapping("/lpsuccess/weekly")
    public ResponseEntity<List<Map<String, Object>>> getSuccessCountByWeek() {
        List<Map<String, Object>> result = statisticsMapper.getSuccessCountByWeek();
        return ResponseEntity.ok(result);
    }

    // 일별 저궤도, 중궤도, 고궤도 성공 수
    @GetMapping("/orbit/day")
    public ResponseEntity<List<Map<String, Object>>> getOrbitCountByDay() {
        List<Map<String, Object>> result = statisticsMapper.getOrbitCountByDay();
        return ResponseEntity.ok(result);
    }
    // 주별 저궤도, 중궤도, 고궤도 성공 수
    @GetMapping("/orbit/week")
    public ResponseEntity<List<Map<String, Object>>> getOrbitCountByWeek() {
        List<Map<String, Object>> result = statisticsMapper.getOrbitCountByWeek();
        return ResponseEntity.ok(result);
    }
    // 유저의 시도횟수랑 성공률 가져옴
    @GetMapping("/userstats")
    public List<Map<String, Object>> getUserStats() {
        return statisticsMapper.getUserStats();
    }
    // 유저별 성공률 (일 기준)
    @GetMapping("/userstats/day")
    public ResponseEntity<List<Map<String, Object>>> getUserStatsByDay() {
        return ResponseEntity.ok(statisticsMapper.getUserStatsByDay());
    }
    // 유저별 성공률 (주 기준)
    @GetMapping("/userstats/week")
    public ResponseEntity<List<Map<String, Object>>> getUserStatsByWeek() {
        return ResponseEntity.ok(statisticsMapper.getUserStatsByWeek());
    }
    @GetMapping("/userhistory")
    public ResponseEntity<?> getUserHistory(HttpServletRequest request) {
        User user = (User) request.getSession().getAttribute("user");

        if (user == null) {
            System.out.println("⚠️ 세션에 유저 정보 없음");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("로그인 정보가 없습니다.");
        }

        try {
            List<RocketHistoryDto> result = statisticsMapper.getUserRocketHistory(user.getUserId());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.out.println("❌ DB 조회 중 오류 발생: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("서버 오류 발생");
        }
    }

    @GetMapping("/allhistory")
    public ResponseEntity<List<RocketHistoryDto>> getAllUserHistory() {
        List<RocketHistoryDto> result = statisticsMapper.getAllUserRocketHistory();
        return ResponseEntity.ok(result);
    }
    
}
