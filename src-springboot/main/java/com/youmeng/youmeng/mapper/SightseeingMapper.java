package com.youmeng.youmeng.mapper;

import com.youmeng.youmeng.domain.po.Sightseeing;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface SightseeingMapper {
    List<Sightseeing> getByIds(List<Long> ids);
}
