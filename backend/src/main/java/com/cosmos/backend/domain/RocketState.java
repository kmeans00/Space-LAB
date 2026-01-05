package com.cosmos.backend.domain;

import lombok.Data;
import java.io.Serializable;

/**
 * RocketState
 * - 로켓 발사 시뮬레이션의 한 tick(프레임)마다 저장되는 상태 정보 클래스
 * - Three.js 좌표 렌더링, HUD 표시, 로그 저장 등에 사용
 */
@Data
public class RocketState {
    private double time;                   // 경과 시간 (초)
    private double mass;                   // 현재 질량 (kg)
    private double velocity;               // 현재 속도 (m/s)
    private double altitude;               // 고도 (m)
    private double acceleration;           // 가속도 (m/s²)
    private double fuelRemaining;          // 남은 연료량 (kg)
    private double dragForce;              // 대기저항 (N)
    private double thrust;                 // 추력 (N)
    private int stage;                     // 현재 단계 (1단, 2단)

    // 3D 좌표계 (Three.js에 position mapping)
    private double positionX;
    private double positionY;
    private double positionZ;

    // 3D 속도 벡터
    private double velocityX;
    private double velocityY;
    private double velocityZ;

    // 3D 가속도 벡터
    private double accelerationX;
    private double accelerationY;
    private double accelerationZ;

    private double angularVelocity;        // 회전 속도 (rad/s)
    private String orientation;            // orientation 표현 (Euler, quaternion 등)

    private double coriolisAcceleration;   // 코리올리 가속도 (m/s²)
    private double centrifugalAcceleration;// 원심 가속도 (m/s²)
    private double earthRotationSpeed;     // 지구 회전 속도 (m/s)
    private double atmosphericDensity;     // 대기 밀도 (kg/m³)
    private double flightPathAngle;        // 비행 경로 각도 (degree)
    private double orbitalVelocityRequired;// 해당 고도에서 필요한 궤도 속도 (m/s)

    private double energy;                 // 총 에너지 (J)
    private String status;                 // 상태 메시지 ("simulating", "stage separation" 등)
    private String orbitRegion;            // 현재 궤도 영역 (LEO, MEO, GEO, HEO)
    private double orbitalPeriod;          // 현재 궤도의 공전 주기 (seconds, 케플러 제3법칙 기반 계산값)

    // 생성자: JSON 직렬화에 필요 시 Jackson/Lombok에 의해 자동 처리
    public RocketState(
            double time, double mass, double velocity, double altitude, double acceleration,
            double fuelRemaining, double dragForce, double thrust, int stage,
            double positionX, double positionY, double positionZ,
            double velocityX, double velocityY, double velocityZ,
            double accelerationX, double accelerationY, double accelerationZ,
            double angularVelocity, String orientation,
            double coriolisAcceleration, double centrifugalAcceleration, double earthRotationSpeed,
            double atmosphericDensity, double flightPathAngle, double orbitalVelocityRequired,
            double energy, String status, String orbitRegion, double orbitalPeriod) {
        this.time = time;
        this.mass = mass;
        this.velocity = velocity;
        this.altitude = altitude;
        this.acceleration = acceleration;
        this.fuelRemaining = fuelRemaining;
        this.dragForce = dragForce;
        this.thrust = thrust;
        this.stage = stage;
        this.positionX = positionX;
        this.positionY = positionY;
        this.positionZ = positionZ;
        this.velocityX = velocityX;
        this.velocityY = velocityY;
        this.velocityZ = velocityZ;
        this.accelerationX = accelerationX;
        this.accelerationY = accelerationY;
        this.accelerationZ = accelerationZ;
        this.angularVelocity = angularVelocity;
        this.orientation = orientation;
        this.coriolisAcceleration = coriolisAcceleration;
        this.centrifugalAcceleration = centrifugalAcceleration;
        this.earthRotationSpeed = earthRotationSpeed;
        this.atmosphericDensity = atmosphericDensity;
        this.flightPathAngle = flightPathAngle;
        this.orbitalVelocityRequired = orbitalVelocityRequired;
        this.energy = energy;
        this.status = status;
        this.orbitRegion = orbitRegion;
        this.orbitalPeriod = orbitalPeriod;
    }


}
