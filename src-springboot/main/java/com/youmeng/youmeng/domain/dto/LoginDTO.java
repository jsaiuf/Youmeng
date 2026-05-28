package com.youmeng.youmeng.domain.dto;

import lombok.*;

import java.io.Serializable;

/**
 * 用户登录 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginDTO implements Serializable {
    // 2种登录方式：用户名 + 密码；邮箱 + 验证码
    private String username;
    private String password;

    private String email;
    private String code;
}