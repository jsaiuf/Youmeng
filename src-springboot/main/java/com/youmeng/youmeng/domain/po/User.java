package com.youmeng.youmeng.domain.po;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 用户实体类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "用户实体")
public class User implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    // 主键
    private Long id;

    // 用户名
    private String username;

    // 密码
    private String password;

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
