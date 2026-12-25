package com.krikbuzz.controller;
import com.krikbuzz.dto.AuthDtos.*;
import com.krikbuzz.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final AuthService auth;
 public AuthController(AuthService a){auth=a;}
 @PostMapping("/signup") public AuthResponse signup(@Valid @RequestBody Signup r){return auth.signup(r);}
 @PostMapping("/login") public AuthResponse login(@Valid @RequestBody Login r){return auth.login(r);}
}