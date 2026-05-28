package com.youmeng.youmeng.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.youmeng.youmeng.domain.po.Explore;
import com.youmeng.youmeng.domain.query.ExplorePageQuery;
import com.youmeng.youmeng.domain.result.PageResult;
import com.youmeng.youmeng.domain.vo.ExploreVO;
import com.youmeng.youmeng.mapper.ExploreMapper;
import com.youmeng.youmeng.service.ExploreService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExploreServiceImpl implements ExploreService {
    private final ExploreMapper exploreMapper;

    @Override
    public PageResult<ExploreVO> page(ExplorePageQuery pageQuery) {
        @SuppressWarnings("resource")
        Page<Explore> page = PageHelper.startPage(pageQuery.getPageNum(), pageQuery.getPageSize()).doSelectPage(
                exploreMapper::page
        );

        List<ExploreVO> list = page.getResult()
                .stream()
                .map(ExploreVO::fromExplore)
                .toList();

        return new PageResult<>(page.getTotal(), list);
    }
}
