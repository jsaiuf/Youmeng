package com.youmeng.youmeng.domain.query;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExplorePageQuery {
    private Integer pageNum;
    private Integer pageSize;
    private String region;
    private String country;
}
