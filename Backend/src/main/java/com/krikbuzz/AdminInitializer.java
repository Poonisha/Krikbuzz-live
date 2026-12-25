
package com.krikbuzz;

import com.krikbuzz.model.AppUser;
import com.krikbuzz.repo.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInitializer {

    @Bean
    CommandLineRunner initializeAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email:admin@krikbuzz.local}") String email,
            @Value("${app.admin.password:Password123}") String password
    ) {
        return args -> {

            AppUser admin = userRepository.findByEmail(email)
                    .orElseGet(AppUser::new);

            admin.email = email;
            admin.name = "Krikbuzz Admin";
            admin.passwordHash = passwordEncoder.encode(password);
            admin.role = "ADMIN";

            userRepository.save(admin);

            System.out.println(
                    "Admin account initialized successfully: " + email
            );
        };
    }
}
