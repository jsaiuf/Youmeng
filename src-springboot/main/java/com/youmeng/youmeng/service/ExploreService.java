package com.youmeng.youmeng.service;


import com.youmeng.youmeng.domain.query.ExplorePageQuery;
import com.youmeng.youmeng.domain.result.PageResult;
import com.youmeng.youmeng.domain.vo.ExploreVO;

public interface ExploreService {
    PageResult<ExploreVO> page(ExplorePageQuery pageQuery);
}
