package com.youmeng.youmeng;

import lombok.extern.slf4j.Slf4j;
import org.springframework.util.DigestUtils;
import org.testng.annotations.Test;

import java.util.*;

@Slf4j
public class MD5Test {
    @Test
    public void test(){
        String s = "123456";
        // e10adc3949ba59abbe56e057f20f883e
        log.info("加密后的文本：{}", DigestUtils.md5DigestAsHex(s.getBytes()));
    }
}
