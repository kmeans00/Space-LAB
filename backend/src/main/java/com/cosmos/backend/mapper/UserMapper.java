package com.cosmos.backend.mapper;

import com.cosmos.backend.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper {

    // DB 인증 유저 찾기
    User findByUserId(@Param("userId") String userId, @Param("userProvider") String userProvider);

    // 회원 가입 처리
    void insertUser(User user);

    // 회원 탈퇴 처리
    void deleteUser(String userId);     // DELETE가 아니라 UPDATE 개념, userStatus를 1에서 0으로 바꿈
}