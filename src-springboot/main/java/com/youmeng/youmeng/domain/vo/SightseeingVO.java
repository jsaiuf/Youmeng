package com.youmeng.youmeng.domain.vo;

import com.youmeng.youmeng.domain.po.Sightseeing;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;


/**
 * 景点视图类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "景点视图")
public class SightseeingVO {
    // 主键
    private Long id;

    // 景点名称
    private String name;

    // 地点
    private String location;

    // 评分
    private BigDecimal rating;

    // 景点图片URL
    private String avatarUrl;

    public static List<SightseeingVO> fromSightSeeing(List<Sightseeing> sightseeings) {
        return sightseeings
                .stream()
                .map(sightseeing -> SightseeingVO.builder()
                        .id(sightseeing.getId())
                        .name(sightseeing.getName())
                        .location(getLocation(sightseeing))
                        .rating(sightseeing.getRating())
                        .avatarUrl(sightseeing.getAvatarUrl())
                        .build())
                .collect(Collectors.toList());
    }

    private static String getLocation(Sightseeing sightseeing) {
        // 国内： 省+市
        if (sightseeing.getDomestic() == 1) {
            return sightseeing.getProvince() + " " + sightseeing.getCity();
        }

        // 国外： 国家+市
        return sightseeing.getCountry() + " " + sightseeing.getCity();
    }
}