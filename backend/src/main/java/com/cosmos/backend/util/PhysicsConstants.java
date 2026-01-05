package com.cosmos.backend.util;

/**
 * 물리 상수 정의 클래스
 * - 모든 물리 계산에서 공통으로 참조
 */
public class PhysicsConstants {
    public static final double G0 = 9.80665;          // 표준 중력 (m/s²)
    public static final double EARTH_RADIUS = 6371000; // 지구 반지름 (m)
    public static final double GM = 3.986e14;         // 지구 중력 상수 (m³/s²)
    public static final double OMEGA = 7.2921e-5;     // 지구 자전 각속도 (rad/s)

    public static final double AIR_DENSITY_SEA_LEVEL = 1.225; // 해수면 대기 밀도 (kg/m³)
    public static final double SCALE_HEIGHT = 8500;   // 대기 밀도 감소 scale height (m)

    private PhysicsConstants() {
        // 상수 클래스 → 인스턴스 생성 방지
    }
}
