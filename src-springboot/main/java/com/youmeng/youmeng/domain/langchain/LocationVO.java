package com.youmeng.youmeng.domain.langchain;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 地点
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "地点")
public class LocationVO {

    /**
     * 纬度
     */
    private Double latitude;

    /**
     * 经度
     */
    private Double longitude;

    /**
     * 地址
     */
    private String address;
}