package com.example.collegeeval.service.auth;

import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class TokenStore {
    private final ConcurrentHashMap<String, Long> tokenToUserId = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, String> tokenToRole = new ConcurrentHashMap<>();

    public void save(String token, long userId, String role) {
        tokenToUserId.put(token, userId);
        tokenToRole.put(token, role);
    }

    public Long getUserId(String token) {
        return tokenToUserId.get(token);
    }

    public String getRole(String token) {
        return tokenToRole.get(token);
    }

    public void remove(String token) {
        tokenToUserId.remove(token);
        tokenToRole.remove(token);
    }
}
