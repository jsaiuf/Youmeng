package com.youmeng.youmeng.domain.vo;

import com.youmeng.youmeng.domain.po.Explore;
import com.youmeng.youmeng.util.BeanUtils;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 收藏ID-类型类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExploreVO {
    private Long id;
    private String name;
    private String image;
    private String region;
    private String country;
    private String city;
    private String budget;
    private List<String> tags;
    private Integer hot;

    public static ExploreVO fromExplore(Explore explore){
        ExploreVO exploreVO = BeanUtils.copyBean(explore, ExploreVO.class);

        String[] tags = explore.getTags().split(",");
        exploreVO.setTags(List.of(tags));

        return exploreVO;
    }
}
