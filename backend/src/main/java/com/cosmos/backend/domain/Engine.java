package com.cosmos.backend.domain;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * Engine
 * - sp_engine 테이블 매핑 클래스
 */
@Data
public class Engine {
    private String engineId;         // engine_id (PK)
    private String logIdEngine;            // log_id (FK)
    private String filePath;         // 파일 경로
    private Long fileSize;           // 파일 크기 (nullable)
    private Integer tickCount;       // tick 개수 (nullable)
    private LocalDateTime createdDt; // 생성일시
    private String finalStatus;
    private String finalOrbitRegion;
    private Double semiMajorAxis;
    private Double eccentricity;
    private Double finalAltitude;
    private Double finalVelocity;
    private Double finalPosX;
    private Double finalPosY;
    private Double finalPosZ;


}