package com.cnscud.blog.controller;

import com.cnscud.blog.security.AdminSessionUser;
import com.cnscud.blog.service.AdminAuthService;
import jakarta.servlet.http.HttpSession;
import java.util.Map;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/auth")
public class AdminAuthController {
    private final AdminAuthService adminAuthService;

    public AdminAuthController(AdminAuthService adminAuthService) {
        this.adminAuthService = adminAuthService;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request, HttpSession session) {
        Optional<AdminSessionUser> sessionUser = adminAuthService.login(request.username(), request.password(), session);
        if (sessionUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                "success", false,
                "message", "用户名或密码错误，请检查后重试。若连续失败，请确认管理员账号已初始化。"
            ));
        }

        return ResponseEntity.ok(Map.of(
            "success", true,
            "user", Map.of("username", sessionUser.get().username())
        ));
    }

    @GetMapping("/me")
    public Map<String, Object> me(HttpSession session) {
        return adminAuthService.currentUser(session)
            .<Map<String, Object>>map(user -> Map.of(
                "authenticated", true,
                "user", Map.of("username", user.username())
            ))
            .orElseGet(() -> Map.of("authenticated", false));
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(HttpSession session) {
        adminAuthService.logout(session);
        return Map.of("success", true);
    }

    public record LoginRequest(String username, String password) {
    }
}
