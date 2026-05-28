package com.youmeng.youmeng.controller;

import com.youmeng.youmeng.context.UserContext;
import com.youmeng.youmeng.domain.dto.LoginDTO;
import com.youmeng.youmeng.domain.dto.UserRegisterDTO;
import com.youmeng.youmeng.domain.result.Result;
import com.youmeng.youmeng.domain.vo.LoginVO;
import com.youmeng.youmeng.domain.vo.UserVO;
import com.youmeng.youmeng.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@Tag(name = "用户接口")
@Slf4j
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/hello")
    @Operation(summary = "测试接口")
    public String hello() {
        log.info("收到测试数据，用户ID：{}", UserContext.getUserId());
        return "你好 hello";
    }

    @PostMapping("/register")
    @Operation(summary = "用户注册")
    public Result<UserVO> register(@RequestBody UserRegisterDTO registerDTO) {
        log.info("用户注册：{}", registerDTO);
        UserVO userVO = userService.register(registerDTO);
        return Result.success(userVO);
    }

    @PostMapping("/login")
    @Operation(summary = "用户登录")
    public Result<LoginVO> login(@RequestBody LoginDTO loginDTO) {
        log.info("用户登录：{}", loginDTO);
        LoginVO loginVO = userService.login(loginDTO);
        return Result.success(loginVO);
    }

    @PutMapping("/logout")
    @Operation(summary = "用户登出")
    public Result<Void> logout() {
        log.info("用户登出");
        userService.logout();
        return Result.success();
    }
}