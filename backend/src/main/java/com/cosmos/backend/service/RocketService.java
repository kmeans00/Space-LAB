package com.cosmos.backend.service;

import com.cosmos.backend.domain.Rocket;
import org.springframework.stereotype.Service;
import static com.cosmos.backend.util.PhysicsConstants.*;

/**
 * RocketService
 * - 로켓 물리 계산식 모음
 * - 공식 출처: https://en.wikipedia.org/wiki/Rocket_equation
 *             https://en.wikipedia.org/wiki/Drag_(physics)
 *             https://en.wikipedia.org/wiki/Centrifugal_force
 */
@Service
public class RocketService {

    /**
     * Δv 계산 (로켓 방정식)
     * 공식: Δv = Isp * g0 * ln(m0 / mf)
     * 참조: https://en.wikipedia.org/wiki/Rocket_equation
     */
    public double DeltaV(Rocket rocket, double isp) {
        double m0 = rocket.getS1Fuel() + rocket.getS2Fuel() + rocket.getSatMass();
        double mf = rocket.getSatMass();
        return isp * G0 * Math.log(m0 / mf);
    }

    // 1단/2단 추진력 계산 (kN → N)
    public double Stage1Thrust(Rocket rocket) {
        return rocket.getS1Thrust() * 1000;
    }

    public double Stage2Thrust(Rocket rocket) {
        return rocket.getS2Thrust() * 1000;
    }

    /**
     * 연료 소모량 계산
     * 공식: massFlowRate = Thrust / (g0 * Isp)
     */
    public double Stage1Fuel(Rocket rocket) {
        double massFlowRate = Stage1Thrust(rocket) / (G0 * getIspByFuelType(rocket.getFuelType()));
        return massFlowRate * rocket.getS1Burntime();
    }

    public double Stage2Fuel(Rocket rocket) {
        double massFlowRate = Stage2Thrust(rocket) / (G0 * getIspByFuelType(rocket.getFuelType()));
        return massFlowRate * rocket.getS2Burntime();
    }

    /**
     * Drag force 공식
     * 공식: Fd = 0.5 * ρ * v² * Cd * A
     * 참조: https://en.wikipedia.org/wiki/Drag_(physics)
     */
    public double DragForce(double airDensity, double velocity, double dragCoefficient, double frontalArea) {
        return 0.5 * airDensity * velocity * velocity * dragCoefficient * frontalArea;
    }

    /**
     * 중력손실 계산
     * 공식: g * t * sinθ
     */
    public double GravityLoss(double burnTime, double angleDegree) {
        double angleRad = Math.toRadians(angleDegree);
        return G0 * burnTime * Math.sin(angleRad);
    }

    /**
     * 궤도 속도 계산
     * 공식: v = sqrt(GM / r)
     */
    public double OrbitVelocity(double altitudeMeters) {
        double r = EARTH_RADIUS + altitudeMeters;
        return Math.sqrt(GM / r);
    }

    // 발사 성공 여부 판단
    public boolean LaunchSuccess(double achievedVelocity, double requiredOrbitVelocity) {
        return achievedVelocity >= requiredOrbitVelocity;
    }

    // 연료 타입에 따른 ISP 반환
    public double getIspByFuelType(String fuelType) {
        if ("고체".equalsIgnoreCase(fuelType)) return 250;
        else if ("액체".equalsIgnoreCase(fuelType)) return 350;
        else throw new IllegalArgumentException("Unknown fuel type: " + fuelType);
    }

    /**
     * 코리올리 가속도
     * 공식: 2 * ω * v * sin(φ)
     * 참조: https://en.wikipedia.org/wiki/Coriolis_force
     */
    public double CoriolisAcceleration(double velocity, double latitudeDegree) {
        double latitudeRad = Math.toRadians(latitudeDegree);
        return 2 * OMEGA * velocity * Math.sin(latitudeRad);
    }

    /**
     * 원심 가속도
     * 공식: ω² * R * cos²(φ)
     * 참조: https://en.wikipedia.org/wiki/Centrifugal_force
     */
    public double CentrifugalAcceleration(double latitudeDegree) {
        double latitudeRad = Math.toRadians(latitudeDegree);
        return OMEGA * OMEGA * EARTH_RADIUS * Math.pow(Math.cos(latitudeRad), 2);
    }

    // 지구 회전속도 계산
    public double EarthRotationSpeed(double latitudeDegree) {
        return OMEGA * EARTH_RADIUS * Math.cos(Math.toRadians(latitudeDegree));
    }
}
