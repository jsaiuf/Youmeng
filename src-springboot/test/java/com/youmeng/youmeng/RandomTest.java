package com.youmeng.youmeng;

import org.testng.annotations.Test;

import java.util.UUID;

public class RandomTest {
    @Test
    public void getDBPassword() {
        String s = UUID.randomUUID().toString();
        System.out.print(s.substring(0, 32));
        // f30e199ca59943ac9958604116e2
    }

    @Test
    public void getRedisPassword() {
        String s = UUID.randomUUID().toString();
        System.out.print(s.substring(0, 32));
        // a2257c1631d348b88c8e1556b7b6
    }
}