package com.cosmos.backend.engine;

import com.cosmos.backend.domain.Engine;
import com.cosmos.backend.domain.Rocket;
import com.cosmos.backend.domain.RocketState;
import com.cosmos.backend.mapper.EngineMapper;
import com.cosmos.backend.mapper.RocketMapper;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.FileWriter;
import java.io.IOException;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.UUID;

import static com.cosmos.backend.util.PhysicsConstants.*;

@Component
@RequiredArgsConstructor
public class PhysicsEngine {

    private final EngineMapper engineMapper;
    private final RocketMapper rocketMapper;

    // 중력 전환(pitch turn) 시작 및 종료 고도 설정 (단위: m)
    private static final double pitchTurnAltitudeStart = 30000; // 30km
    private static final double pitchTurnAltitudeEnd = 60000;   // 60km

    // 로켓 시뮬레이션을 실행하고, 결과를 JSON 로그 파일로 저장한 후 경로 반환
    public String simulateAndSave(Rocket rocket, double deltaTime, String logIdEngine, Double apiAirDensity) throws Exception {
        Gson gson = new GsonBuilder().serializeSpecialFloatingPointValues().create();

        // 로그 파일 저장 경로 설정
        String baseDir = new File("uploads/simulation").getAbsolutePath();
        File dir = new File(baseDir);
        if (!dir.exists()) dir.mkdirs();

        // 고유 엔진 ID 및 로그 파일명 설정
        String engineId = logIdEngine;
        String filename = "log_" + engineId + ".json";
        File jsonFile = Paths.get(baseDir, filename).toFile();

        int tickCount = 0;
        double time = 0;
        int stage = 1;
        boolean stageJustChanged = false;

        // 초기 질량 = 1단+2단 연료 + 위성 질량
        double mass = rocket.getS1Fuel() + rocket.getS2Fuel() + rocket.getSatMass();
        double fuelRemaining = rocket.getS1Fuel();
        double isp = getIspByFuelType(rocket.getFuelType());

        // 발사 위치 위도/경도에 따른 지구 자전 속도 고려한 초기 속도
        double latitude = rocket.getLcLatitude();
        double longitude = rocket.getLcLongtitude();
        double earthRotationSpeed = OMEGA * EARTH_RADIUS;

        double velX = -earthRotationSpeed * Math.sin(Math.toRadians(longitude)) * Math.cos(Math.toRadians(latitude));
        double velY = 0.0;
        double velZ = earthRotationSpeed * Math.cos(Math.toRadians(longitude)) * Math.cos(Math.toRadians(latitude));

        // [1] 위치 초기화는 rStart 계산 전에 고정
        final double posX0 = EARTH_RADIUS * Math.cos(Math.toRadians(latitude)) * Math.cos(Math.toRadians(longitude));
        final double posY0 = EARTH_RADIUS * Math.sin(Math.toRadians(latitude));
        final double posZ0 = EARTH_RADIUS * Math.cos(Math.toRadians(latitude)) * Math.sin(Math.toRadians(longitude));
        final double rStart = Math.sqrt(posX0 * posX0 + posY0 * posY0 + posZ0 * posZ0);

        // [2] 실제 위치는 posX, Y, Z에 복사
        double posX = posX0;
        double posY = posY0;
        double posZ = posZ0;

        double azimuthAngle = rocket.getLaunchAzimuth();
        double previousPitchAngle = 90;

        // 시뮬레이션 결과 저장용 변수
        String finalOrbitRegion = "suborbital", finalStatus = "simulating";
        double finalVelocity = 0, finalAltitude = 0, finalEccentricity = 0, finalSemiMajorAxis = 0;
        double finalPosX = 0, finalPosY = 0, finalPosZ = 0;

        try (FileWriter writer = new FileWriter(jsonFile)) {
            writer.write("[\n");
            boolean first = true;

            while (true) {
                // 현재 고도 계산
                double r = Math.sqrt(posX * posX + posY * posY + posZ * posZ);
                double altitude = Math.max(r - rStart, 0);

                // 고도에 따라 pitchAngle 조정 (gravity turn 구현)
                double pitchAngle = 90;
                if (altitude > pitchTurnAltitudeStart && altitude < pitchTurnAltitudeEnd) {
                    double ratio = (altitude - pitchTurnAltitudeStart) / (pitchTurnAltitudeEnd - pitchTurnAltitudeStart);
                    pitchAngle = 90 - 85 * Math.pow(ratio, 1.5); // 더 부드럽게 기울이기
                } else if (altitude >= pitchTurnAltitudeEnd) {
                    pitchAngle = 0; // 거의 수평
                }
                if (stageJustChanged) {
                    pitchAngle = (previousPitchAngle + pitchAngle) / 2.0;
                    stageJustChanged = false;
                }
                previousPitchAngle = pitchAngle;

                // 대기 밀도 계산 (고도에 따른 지수함수 감소)
                double airDensity = (apiAirDensity != null ? apiAirDensity : AIR_DENSITY_SEA_LEVEL)
                        * Math.exp(-altitude / SCALE_HEIGHT);

                // 속도 및 마하 수, 항력계수, 항력 계산
                double velocityMagnitude = Math.sqrt(velX * velX + velY * velY + velZ * velZ);
                double mach = velocityMagnitude / speedOfSoundAtAltitude(altitude);
                double cd = getCdByMachSpline(mach);
                double dragForce = 0.5 * airDensity * velocityMagnitude * velocityMagnitude * cd * rocket.getFrontalArea();
                double dragX = -(dragForce / velocityMagnitude) * velX;
                double dragY = -(dragForce / velocityMagnitude) * velY;
                double dragZ = -(dragForce / velocityMagnitude) * velZ;

                // 중력 가속도 계산
                double gravityAccel = GM / (r * r);
                double gravityX = -gravityAccel * posX / r;
                double gravityY = -gravityAccel * posY / r;
                double gravityZ = -gravityAccel * posZ / r;

                // 추력 및 연료 소비량 계산
                double thrust = (stage == 1 ? rocket.getS1Thrust() : rocket.getS2Thrust()) * 1000;
                double massFlowRate = (thrust > 0) ? thrust / (G0 * isp) : 0;
                double fuelConsumed = massFlowRate * deltaTime;

                fuelRemaining -= fuelConsumed;
                if (fuelRemaining < 0) fuelRemaining = 0;
                mass -= fuelConsumed;
                if (mass < rocket.getSatMass()) mass = rocket.getSatMass();

                // 스테이지 전환
                if (stage == 1 && fuelRemaining <= 0) {
                    fuelRemaining = rocket.getS2Fuel();
                    isp = getIspByFuelType(rocket.getFuelType());
                    stage = 2;
                    stageJustChanged = true;
                } else if (stage == 2 && fuelRemaining <= 0) {
                    thrust = 0;
                }
                thrust = (fuelRemaining > 0) ? thrust : 0;


                // 추력 벡터 계산 (pitch, azimuth 반영)
                double[] thrustVec = getGravityTurnThrustVector(time, thrust, posX, posY, posZ, azimuthAngle, pitchAngle);

                // 가속도 = (추력 + 항력 + 중력) / 질량
                double accX = (thrustVec[0] + dragX + gravityX) / mass;
                double accY = (thrustVec[1] + dragY + gravityY) / mass;
                double accZ = (thrustVec[2] + dragZ + gravityZ) / mass;
                double netAcceleration = Math.sqrt(accX * accX + accY * accY + accZ * accZ);

                // 속도 업데이트
                velX += accX * deltaTime;
                velY += accY * deltaTime;
                velZ += accZ * deltaTime;

                // 위치 업데이트
                posX += velX * deltaTime;
                posY += velY * deltaTime;
                posZ += velZ * deltaTime;

                velocityMagnitude = Math.sqrt(velX * velX + velY * velY + velZ * velZ);

                // 궤도 요소 계산: eccentricity, semi-major axis, energy
                double[] rVec = { posX, posY, posZ };
                double[] vVec = { velX, velY, velZ };
                double[] hVec = {
                        rVec[1] * vVec[2] - rVec[2] * vVec[1],
                        rVec[2] * vVec[0] - rVec[0] * vVec[2],
                        rVec[0] * vVec[1] - rVec[1] * vVec[0]
                };
                double[] vxh = {
                        vVec[1] * hVec[2] - vVec[2] * hVec[1],
                        vVec[2] * hVec[0] - vVec[0] * hVec[2],
                        vVec[0] * hVec[1] - vVec[1] * hVec[0]
                };
                double rMag = Math.sqrt(posX * posX + posY * posY + posZ * posZ);
                double[] eVec = {
                        vxh[0] / GM - posX / rMag,
                        vxh[1] / GM - posY / rMag,
                        vxh[2] / GM - posZ / rMag
                };

                double eccentricity = Math.sqrt(eVec[0] * eVec[0] + eVec[1] * eVec[1] + eVec[2] * eVec[2]);
                double energy = (velocityMagnitude * velocityMagnitude) / 2 - GM / r;
                double semiMajorAxis = (energy < 0 && Double.isFinite(energy)) ? -GM / (2 * energy) : Double.POSITIVE_INFINITY;
                String orbitRegion = getOrbitRegion(altitude);


                // 연료가 전부 소모 시 결과 상태 판단
                String currentStatus = "simulating";
                if (fuelRemaining <= 0 && thrust <= 0) {
                    if (eccentricity < 1 && altitude > 160_000) {
                        currentStatus = "completed";
                    } else if (eccentricity >= 1 && semiMajorAxis > 6.0e7) {
                        currentStatus = "escape_failed";
                    } else {
                        currentStatus = "failed";
                    }

                    finalStatus = currentStatus;
                    finalOrbitRegion = orbitRegion;
                    finalVelocity = velocityMagnitude;
                    finalAltitude = altitude;
                    finalEccentricity = eccentricity;
                    finalSemiMajorAxis = semiMajorAxis;
                    finalPosX = posX;
                    finalPosY = posY;
                    finalPosZ = posZ;

                    System.out.println(" Simulation Result:");
                    System.out.println(" - Status          : " + finalStatus);
                    System.out.println(" - Orbit Region    : " + finalOrbitRegion);
                    System.out.println(" - Semi-Major Axis : " + finalSemiMajorAxis);
                    System.out.println(" - Eccentricity    : " + finalEccentricity);
                    System.out.println(" - Altitude        : " + finalAltitude);
                    System.out.println(" - Velocity        : " + finalVelocity);
                    System.out.println(" - fianlPosX       : " + finalPosX);
                    System.out.println(" - fianlPosY       : " + finalPosY);
                    System.out.println(" - fianlPosZ       : " + finalPosZ);
                }

                // RocketState 객체로 상태 저장
                RocketState state = new RocketState(
                        time, mass, velocityMagnitude, altitude, netAcceleration,
                        fuelRemaining, dragForce, thrust, stage,
                        posX, posY, posZ,
                        velX, velY, velZ,
                        accX, accY, accZ,
                        eccentricity, null,
                        calculateCoriolis(velocityMagnitude, latitude),
                        calculateCentrifugal(latitude),
                        calculateEarthRotation(latitude),
                        airDensity, pitchAngle, azimuthAngle,
                        semiMajorAxis, currentStatus,
                        orbitRegion, 2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxis, 3) / GM)
                );

                // 5틱마다 또는 시뮬레이션 종료 시 기록
                if (tickCount % 5 == 0 || !currentStatus.equals("simulating")) {
                    if (!first) writer.write(",\n");
                    writer.write(gson.toJson(state));
                    first = false;
                }

                tickCount++;
                time += deltaTime;

                if (!currentStatus.equals("simulating")) break;
            }

            writer.write("\n]");
        } catch (IOException e) {
            e.printStackTrace();
        }

        // DB에 로그 경로, 크기 등 저장
        Engine engine = new Engine();
        engine.setEngineId(engineId);
        engine.setFilePath("/uploads/simulation/" + filename);
        engine.setFileSize(jsonFile.length());
        engine.setTickCount(tickCount);
        engine.setCreatedDt(LocalDateTime.now());
        engine.setFinalStatus(finalStatus);
        engine.setFinalOrbitRegion(finalOrbitRegion);
        engine.setSemiMajorAxis(safe(finalSemiMajorAxis));
        engine.setEccentricity(safe(finalEccentricity));
        engine.setFinalAltitude(safe(finalAltitude));
        engine.setFinalVelocity(safe(finalVelocity));
        engine.setFinalPosX(safe(finalPosX));
        engine.setFinalPosY(safe(finalPosY));
        engine.setFinalPosZ(safe(finalPosZ));
        engineMapper.insertEngineData(engine);
        rocketMapper.insertRocket(rocket);

        return "/uploads/simulation/" + filename;
    }

    private Double safe(Double val) {
        return (val == null || !Double.isFinite(val)) ? null : val;
    }

    // Gravity Turn 추력 벡터 계산
    private double[] getGravityTurnThrustVector(double time, double thrust, double posX, double posY, double posZ, double azimuthAngle, double pitchAngle) {
        return computeLocalThrustVector(thrust, pitchAngle, azimuthAngle, posX, posY, posZ);
    }

    private double[] normalize(double[] v) {
        double mag = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        if (mag == 0) return new double[]{0, 0, 0}; // divide-by-zero 방지
        return new double[]{ v[0] / mag, v[1] / mag, v[2] / mag };
    }

    private double[] computeLocalThrustVector(double thrust, double pitch, double azimuth, double posX, double posY, double posZ) {
        // 위치 벡터 기준 단위 벡터
        double[] up = normalize(new double[]{posX, posY, posZ});

        // 위도/경도 계산
        double rMag = Math.sqrt(posX * posX + posY * posY + posZ * posZ);
        double latRad = Math.asin(posY / rMag);
        double lonRad = Math.atan2(posZ, posX);

        // 진짜 동쪽 벡터 (적도에서 tangent 방향)
        double[] east = normalize(new double[]{
                -Math.sin(lonRad), 0, Math.cos(lonRad)
        });

        // 진짜 북쪽 벡터 (up × east)
        double[] north = normalize(new double[]{
                up[1] * east[2] - up[2] * east[1],
                up[2] * east[0] - up[0] * east[2],
                up[0] * east[1] - up[1] * east[0]
        });

        // pitch와 azimuth 적용
        double pitchRad = Math.toRadians(pitch);
        double azimuthRad = Math.toRadians(azimuth);

        double[] dir = new double[3];
        for (int i = 0; i < 3; i++) {
            dir[i] =
                    north[i] * Math.cos(pitchRad) * Math.cos(azimuthRad) +
                            east[i] * Math.cos(pitchRad) * Math.sin(azimuthRad) +
                            up[i] * Math.sin(pitchRad);
        }

        return new double[]{ dir[0] * thrust, dir[1] * thrust, dir[2] * thrust };
    }



    /*
    // 추력 벡터 회전 (Pitch, Azimuth 적용된 3D 벡터 반환)
    private double[] rotateThrustVector(double pitch, double azimuth, double magnitude) {
        double x = magnitude * Math.cos(Math.toRadians(pitch)) * Math.cos(Math.toRadians(azimuth));
        double y = magnitude * Math.sin(Math.toRadians(pitch));
        double z = magnitude * Math.cos(Math.toRadians(pitch)) * Math.sin(Math.toRadians(azimuth));
        return new double[]{x, y, z};
    }
    */

    // 마하 수에 따른 항력계수 보간값
    private double getCdByMachSpline(double mach) {
        if (mach < 0.8) return 0.5 + 0.25 * mach;
        else if (mach < 1.2) return 0.7 - 0.25 * (mach - 0.8);
        else return 0.6;
    }

    // 고도에 따른 음속 계산
    private double speedOfSoundAtAltitude(double altitude) {
        return 340.29 - 0.003 * altitude;
    }

    // 연료 종류별 ISP 반환
    private double getIspByFuelType(String fuelType) {
        if ("Solid".equalsIgnoreCase(fuelType)) return 250;
        if ("Liquid".equalsIgnoreCase(fuelType)) return 350;
        throw new IllegalArgumentException("Unknown fuel type: " + fuelType);
    }

    // Coriolis 효과 계산
    private double calculateCoriolis(double velocity, double latitude) {
        return 2 * OMEGA * velocity * Math.sin(Math.toRadians(latitude));
    }

    // 원심력 효과 계산
    private double calculateCentrifugal(double latitude) {
        return OMEGA * OMEGA * EARTH_RADIUS * Math.pow(Math.cos(Math.toRadians(latitude)), 2);
    }

    // 지구 자전 속도 계산
    private double calculateEarthRotation(double latitude) {
        return OMEGA * EARTH_RADIUS * Math.cos(Math.toRadians(latitude));
    }

    // 궤도 종류 판단
    private String getOrbitRegion(double finalAltitude) {
        if (finalAltitude >= 35_786_000) return "HEO";       // 타원 고궤도
        if (finalAltitude >= 2_000_000) return "MEO";        // 중궤도
        if (finalAltitude >= 160_000) return "LEO";          // 저궤도
        return "suborbital";                                 // 대기권 내 (실패)
    }

}
