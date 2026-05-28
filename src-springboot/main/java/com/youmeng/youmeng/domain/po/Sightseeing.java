package com.youmeng.youmeng.domain.po;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 景点实体类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "用户实体")
public class Sightseeing implements Serializable {
    // 主键
    private Long id;

    // 景点名称
    private String name;

    // 是否国内（0：国外，1：国内）
    private Integer domestic;

    // 国家
    private String country;

    // 省
    private String province;

    // 市
    private String city;

    // 评分
    private BigDecimal rating;

    // 景点图片URL
    private String avatarUrl;
}