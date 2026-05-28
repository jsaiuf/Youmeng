package com.youmeng.youmeng.controller;

import com.youmeng.youmeng.domain.result.Result;
import com.youmeng.youmeng.service.SightseeingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@Tag(name = "收藏接口")
@RequiredArgsConstructor
@RequestMapping("/sightseeings")
public class SightseeingController {

    private final SightseeingService sightseeingService;

    @PostMapping("/add/{id}")
    public Result<Void> add(@PathVariable Long id) {
        log.info("添加收藏，参数：{}", id);
        sightseeingService.add(id);
        return Result.success();
    }
}
