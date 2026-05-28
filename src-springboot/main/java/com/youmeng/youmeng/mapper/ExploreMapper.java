package com.youmeng.youmeng.mapper;

import com.youmeng.youmeng.domain.po.Explore;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface ExploreMapper {
    List<Explore> page();
}
