package com.cosmos.backend.domain;
import lombok.Data;

@Data
public class Orbit {
    private String orbitId; // 궤도 시뮬레이 고유ID
    private String simIdLc; // 발사 시뮬레이션 ID
    private float initAltitude; // 초기 고도(km)
    private float initVel; // 초기 속도(km/s)
    private float orbitAngle; // 궤도 경사각
    private float decayRate; // 고도 하락 속도(km/day)
    private int orbitEnable; // 궤도 유지 기능 사용 여
    private float satFuel; // 궤도 유지용 연료사용량(kg)
    private int satFuelmode; // 최소 연료모드 사용여부
    private float targetAltitude; // 목표 고도(km)
    private int orbitCnt; // 궤도 조정 명령 횟수
    private String orbitStatus; // 상태(정상/붕괴/추락)
    private String simDt; // 궤도 시뮬레이션 시작 시간
}
