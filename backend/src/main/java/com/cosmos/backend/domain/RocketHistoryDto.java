package com.cosmos.backend.domain;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RocketHistoryDto {
    private String userName;
    private String rocketModel;
    private String lcSite;
    private String finalOrbitRegion;  // 궤도 이름
    private String finalStatus;       // 성공/실패 여부
    private LocalDateTime createdDt;  // 발사 날짜
    private String simId;
}

