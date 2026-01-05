package com.cosmos.backend.mapper;

import java.util.List;
import java.util.Map;

import com.cosmos.backend.domain.RocketHistoryDto;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface StatisticsMapper {
    /* 발사대별 성공 수 */
    List<Map<String, Object>> getSuccessCountByDay();
    List<Map<String, Object>> getSuccessCountByWeek();
    /* 저궤도, 중궤도, 고궤도 성공 수 */
    List<Map<String, Object>> getOrbitCountByDay();
    List<Map<String, Object>> getOrbitCountByWeek();
    /* 유저별 성공률 및 시도 횟수 */
    List<Map<String, Object>> getUserStats();
    // 유저별 성공률 (일별)
    List<Map<String, Object>> getUserStatsByDay();
    // 유저별 성공률 (주별)
    List<Map<String, Object>> getUserStatsByWeek();
    // 유저 아이디로 로켓 결과들 가져오기
    List<RocketHistoryDto> getUserRocketHistory(String userId);
    // 모든 유저 로켓 결과 가져오기
    List<RocketHistoryDto> getAllUserRocketHistory();
}
