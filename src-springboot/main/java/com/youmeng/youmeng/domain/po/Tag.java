package com.youmeng.youmeng.domain.po;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 景点实体类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "标签")
@SuppressWarnings("unused")
public class Tag {
    // 主键
    private Long id;

    // 描述
    private String description;

    // 类型
    private Integer type;
}
