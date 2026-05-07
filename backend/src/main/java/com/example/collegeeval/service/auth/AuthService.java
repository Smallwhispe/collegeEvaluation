package com.example.collegeeval.service.auth;

import com.example.collegeeval.api.dto.auth.LoginRequest;
import com.example.collegeeval.api.dto.auth.LoginResponse;
import com.example.collegeeval.domain.auth.User;
import com.example.collegeeval.repo.auth.UserRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final TokenStore tokenStore;

    public AuthService(UserRepository userRepository, TokenStore tokenStore) {
        this.userRepository = userRepository;
        this.tokenStore = tokenStore;
    }

    public LoginResponse login(LoginRequest req) {
        User user = userRepository.findByUsername(req.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("用户名或密码错误"));

        if (!user.getPassword().equals(req.getPassword())) {
            throw new IllegalArgumentException("用户名或密码错误");
        }

        String token = UUID.randomUUID().toString();
        tokenStore.save(token, user.getId(), user.getRole());

        return LoginResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .displayName(user.getDisplayName())
                .role(user.getRole())
                .token(token)
                .build();
    }
}
