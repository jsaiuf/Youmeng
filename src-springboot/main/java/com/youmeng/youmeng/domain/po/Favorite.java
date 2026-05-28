package com.youmeng.youmeng.domain.po;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 *  收藏表
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "收藏实体")
@SuppressWarnings("unused")
public class Favorite {
    // 主键
    private Long id;

    // 类型 1：景点
    private Integer type;

    // 用户ID
    private Long userId;

    // 收藏 ID
    private Long favoriteId;

    // 添加时间
    private LocalDateTime createTime;
}