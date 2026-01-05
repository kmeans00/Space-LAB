package com.cosmos.backend.domain;
import lombok.Data;

@Data
public class OrbitCommand {
    private String commandId; // 명령 고유 id
    private String simOrbitId; // 궤도 시뮬레이션 id
    private String commandType; // 조정방향(순방향/역방향)
    private float deltaV; // 델타v(속도변화, m/s)
    private float executeTime; // 명령 실행 예정 시간(T+초)
    private String simDt; // 명령 생성 시간

}
