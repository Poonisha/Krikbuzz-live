package com.krikbuzz.service;

import com.krikbuzz.dto.AuthDtos.*;
import com.krikbuzz.model.AppUser;
import com.krikbuzz.repo.UserRepository;
import com.krikbuzz.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
 private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
 public AuthService(UserRepository u,PasswordEncoder e,JwtService j){users=u;encoder=e;jwt=j;}
 public AuthResponse signup(Signup r){
  if(users.existsByEmail(r.email().toLowerCase())) throw new IllegalArgumentException("Email already registered");
  AppUser u=new AppUser();u.email=r.email().toLowerCase();u.name=r.name();u.passwordHash=encoder.encode(r.password());u.role="FAN";users.save(u);return response(u);
 }
 public AuthResponse login(Login r){
  AppUser u=users.findByEmail(r.email().toLowerCase()).orElseThrow(()->new IllegalArgumentException("Invalid email or password"));
  if(!encoder.matches(r.password(),u.passwordHash)) throw new IllegalArgumentException("Invalid email or password");
  return response(u);
 }
 private AuthResponse response(AppUser u){return new AuthResponse(jwt.generate(u.email,u.role),new UserView(u.id,u.email,u.name,u.role));}
}