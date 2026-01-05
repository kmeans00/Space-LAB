package com.cosmos.backend.mapper;

import com.cosmos.backend.domain.Engine;
import com.cosmos.backend.domain.Rocket;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface EngineMapper {

    //@param engine Engine 객체 (engineId, filePath, fileSize, tickCount, createdDt 포함)
    void insertEngineData(Engine engine);

    //모든 엔진 데이터 조회 (테스트용 or 관리용)
    List<Engine> selectAllEngines();

    // 특정 엔진 데이터 조회
    Engine selectEngineByFilePath(String filePath);

    // 아이디로 특정 엔진 데이터 조회
    Engine selectEngineBySimId(String simId);
}
