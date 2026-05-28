package com.youmeng.youmeng.domain.vo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 登录视图
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginVO implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    private String token;

    // 主键
    private Long id;

    // 用户名
    private String username;

    // 邮箱
    private String email;

    // 昵称
    private String nickname;

    // 手机号
    private String phone;

    // 性别 0 女 1 男
    private String sex;

    // 头像 URL
    private String avatarUrl;

    // 注册时间
    private LocalDateTime createTime;
}