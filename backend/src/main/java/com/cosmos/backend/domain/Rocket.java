package com.cosmos.backend.domain;
import lombok.Data;

import java.sql.Date;

@Data
public class Rocket {
    private String simId; // 시뮬레이션 고유 id
    private String userIdRocket; // 시뮬레이션 사용자 id
    private String rocketModel; // 로켓 이름
    private float s1Thrust; // 1단 추력(kN)
    private float s1Burntime; // 1단 연소시간(s)
    private float s2Thrust; // 2단 추력(kN)
    private float s2Burntime; // 2단 연소시간(s)
    private float satMass; // 인공위성 질량
    private String fuelType; // 연료 종류(고체/액체)
    private float s1Fuel; // 1단 연료량(kg)
    private float s2Fuel; // 2단 연료량(kg)
    private String lcSite; // 발사대 장소
    private float lcLatitude; // 발사대 위도
    private float lcLongtitude; // 발사대 경도
    private float lcAngle; // 발사 각도
    private Date lcDt; // 발사 예정일
    private String simResult; // 결과(성공/실패)
    private String simDt; // 발사 생성 일시
    private String weather; // 날씨
    private float temperature; // 기온
    private float windVel; // 풍속
    private float windDir; // 풍향
    private float dragCoefficient; // (항력계수) → 로켓의 공기 저항 정도
    private float frontalArea; //  (정면 단면적) → 로켓이 공기와 맞닿는 면적
    private double launchAzimuth; // 발사 방위각
    private String orbitName; // 위성 이름

}