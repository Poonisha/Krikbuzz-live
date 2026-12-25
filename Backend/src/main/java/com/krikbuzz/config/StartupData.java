package com.krikbuzz.config;
import com.krikbuzz.model.AppUser;
import com.krikbuzz.repo.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;
@Configuration
public class StartupData {
 @Bean CommandLineRunner seedAdmin(UserRepository users,PasswordEncoder encoder,
   @Value("${app.admin.email}") String email,@Value("${app.admin.password}") String password){
  return args->{if(!users.existsByEmail(email.toLowerCase())){AppUser u=new AppUser();u.email=email.toLowerCase();u.name="Krikbuzz Admin";u.passwordHash=encoder.encode(password);u.role="ADMIN";users.save(u);}};
 }
}