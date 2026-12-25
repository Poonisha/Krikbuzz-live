package com.krikbuzz.dto;
import jakarta.validation.constraints.*;
public class AuthDtos {
 public record Signup(@Email @NotBlank String email,@Size(min=8) String password,@NotBlank String name) {}
 public record Login(@Email @NotBlank String email,@NotBlank String password) {}
 public record UserView(Long id,String email,String name,String role) {}
 public record AuthResponse(String token,UserView user) {}
}