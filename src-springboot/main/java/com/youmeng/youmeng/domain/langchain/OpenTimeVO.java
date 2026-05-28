package com.youmeng.youmeng.domain.langchain;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 开放时间
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "开放时间")
public class OpenTimeVO {

    /**
     * 开始时间
     */
    private String start;

    /**
     * 结束时间
     */
    private String end;

    /**
     * 停止售票时间
     */
    @JsonProperty("ticket_stop")
    private String ticketStop;

    /**
     * 停止入园时间
     */
    @JsonProperty("entry_stop")
    private String entryStop;
}