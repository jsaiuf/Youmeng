package com.youmeng.youmeng.domain.langchain;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


/**
 * 交通
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "交通")
public class TransportVO {
    /**
     * 步行时间
     */
    @JsonProperty("walk_time")
    private String walkTime;

    /**
     * 距离
     */
    private String distance;
}
