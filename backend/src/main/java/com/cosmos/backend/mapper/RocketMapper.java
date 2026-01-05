package com.cosmos.backend.mapper;

import com.cosmos.backend.domain.Rocket;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface RocketMapper {
    void insertRocket(Rocket rocket);
    Rocket selectRocketBySimId(String simId);
}
