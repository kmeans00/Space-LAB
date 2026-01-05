package com.cosmos.backend.domain;
import lombok.Data;

@Data
public class User {
    private String userId;          // 소셜 플랫폼 고유 ID
    private String userEmail;       // 유저 이메일
    private String userName;        // 유저 이름
    private String userDt;          // 가입 일시
    private String userProvider;    // 소셜 제공자(google, naver, kakao)
    private int userStatus;         // 유저 상태
    private String userProfile;     // 유저 프로필 사진
    private String userDeletedAt;   // 탈퇴 일시
}