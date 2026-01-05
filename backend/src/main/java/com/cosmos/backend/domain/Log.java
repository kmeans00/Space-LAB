package com.cosmos.backend.domain;
import lombok.Data;

@Data
public class Log {
    private String logId; // 로그 고유 id
    private String lcIdLog; // 로켓발사 시뮬레이션 id
    private String orbitIdLog; // 궤도 시뮬레이션 id
    private float time; // 경과시간(초)
    private float altitude; // 고도(km)
    private float velocity; // 속도(m/s or km/s)
    private float acceleration; // 가속도(m/s²)
    private float fuelRemaining; // 남은 연료량(kg)
    private String simDt; // 기록 생성 시간
}
