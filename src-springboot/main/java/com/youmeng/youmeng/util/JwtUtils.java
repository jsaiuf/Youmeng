package com.youmeng.youmeng.util;

import com.youmeng.youmeng.properties.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component

public class JwtUtils {

    private final JwtProperties jwtProperties;

    private final SecretKey key;

    public JwtUtils(JwtProperties jwtProperties) {
        this.jwtProperties = jwtProperties;
        this.key = Keys.hmacShaKeyFor(
                jwtProperties.getSecret().getBytes()
        );
    }

    public String createToken(Long userId) {
        return Jwts.builder()
                .claim("user_id", userId)
                .setExpiration(new Date(System.currentTimeMillis() + jwtProperties.getDuration()))       // 测试期间，超时时间设置为30000min
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public  Claims parseToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}