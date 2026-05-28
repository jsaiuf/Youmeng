package com.youmeng.youmeng.service.impl;

import com.youmeng.youmeng.constant.MessageConstant;
import com.youmeng.youmeng.context.UserContext;
import com.youmeng.youmeng.domain.dto.LoginDTO;
import com.youmeng.youmeng.domain.dto.UserRegisterDTO;
import com.youmeng.youmeng.domain.vo.LoginVO;
import com.youmeng.youmeng.domain.vo.UserVO;
import com.youmeng.youmeng.exception.LoginFailedException;
import com.youmeng.youmeng.exception.RegisterException;
import com.youmeng.youmeng.mapper.UserMapper;
import com.youmeng.youmeng.service.UserService;
import com.youmeng.youmeng.util.BeanUtils;
import com.youmeng.youmeng.util.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.youmeng.youmeng.domain.po.User;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.DigestUtils;

import java.util.concurrent.TimeUnit;

/**
 * 用户业务层
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final StringRedisTemplate stringRedisTemplate;

    private final JwtUtils jwtUtils;


    public UserVO register(UserRegisterDTO registerDTO) {
        // 1. 判断当前用户名是否已经被占用
        String username = registerDTO.getUsername();
        User user = userMapper.getByUsernameAndPassword(username, null);
        if (user != null) {
            throw new RegisterException(MessageConstant.USERNAME_ALREADY_EXISTS);
        }

        // 2. 对密码进行加密
        String password = registerDTO.getPassword();
        String codedPassword = DigestUtils.md5DigestAsHex(password.getBytes());

        user = User.builder()
                .username(username)
                .password(codedPassword)
                .build();
        userMapper.insert(user);

        return BeanUtils.copyBean(user, UserVO.class);
    }

    /**
     * 登录
     */
    public LoginVO login(LoginDTO loginDTO) {
        // 1. 判断username 和 password 是否为空，如果为空表示登录失败，抛出业务异常
        String username = loginDTO.getUsername();
        String password = loginDTO.getPassword();

        if (username == null || password == null) {
            throw new LoginFailedException(MessageConstant.LOGIN_FAILED);
        }

        User user = userMapper.getByUsernameAndPassword(username, DigestUtils.md5DigestAsHex(password.getBytes()));

        if (user == null) {
            throw new LoginFailedException(MessageConstant.PASSWORD_ERROR);
        }

        // 2. 生成token
        Long id = user.getId();
        String token = jwtUtils.createToken(id);

        // 3. Token 存入 Redis
        String redisKey = "user:login:" + id;
        stringRedisTemplate.opsForValue().set(redisKey, token, 30_000, TimeUnit.MINUTES);

        // 4. 返回结果
        LoginVO loginVO = BeanUtils.copyBean(user, LoginVO.class);
        loginVO.setToken(token);

        return loginVO;
    }

    @Override
    public void logout() {
        Long userId = UserContext.getUserId();
        String redisKey = "user:login:" + userId;
        stringRedisTemplate.delete(redisKey);
    }
}