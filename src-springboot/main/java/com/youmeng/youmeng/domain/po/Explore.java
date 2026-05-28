package com.youmeng.youmeng.domain.po;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 收藏表
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "收藏实体")
public class Explore {
    private Long id;
    private String name;
    private String image;
    private String region;
    private String country;
    private String city;
    private String budget;
    private String tags;
    private Integer hot;
}
