package com.youmeng.youmeng.domain.langchain;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 日程
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "日程")
public class DayPlanVO {
    /**
     * 第几天
     */
    private Integer day;

    /**
     * 当天标题
     */
    private String title;

    /**
     * 日期
     */
    private String date;

    /**
     * 天气
     */
    private String weather;

    /**
     * 当天安排
     */
    private List<ScheduleItemVO> schedule;
}
