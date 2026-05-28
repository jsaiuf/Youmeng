package com.youmeng.youmeng.domain.langchain;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;


/**
 * 规划条目
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "规划条目")
public class ScheduleItemVO {
    /**
     * 顺序
     */
    private Integer order;

    /**
     * 地点名称
     */
    private String place;

    /**
     * 开放时间
     */
    @JsonProperty("open_time")
    private OpenTimeVO openTime;

    /**
     * 推荐游览时间
     */
    @JsonProperty("recommended_time")
    private String recommendedTime;

    /**
     * 停留时长
     */
    private String duration;

    /**
     * 活动内容
     */
    private String activity;

    /**
     * 描述
     */
    private String description;

    /**
     * 小贴士
     */
    private String tips;

    /**
     * 交通信息
     */
    private String transport;

    /**
     * 标签
     */
    private List<String> tags;

    /**
     * 标签
     */
    private List<String> images;

    /**
     * 地点
     */
    private LocationVO location;

    /**
     * 地点
     */
    private TransportVO transportDetail;

}