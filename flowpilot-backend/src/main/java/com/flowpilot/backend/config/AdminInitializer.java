
package com.flowpilot.backend.config;

import com.flowpilot.backend.entity.User;
import com.flowpilot.backend.entity.UserRole;
import com.flowpilot.backend.repository.UserRepository;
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
            @Value("${app.admin.email:admin@flowpilot.local}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword
    ) {
        return args -> {
            if (userRepository.existsByEmail(adminEmail)) {
                System.out.println("FlowPilot ADMIN account already exists.");
                return;
            }

            if (adminPassword.isBlank()) {
                System.out.println(
                        "ADMIN initialization skipped: ADMIN_PASSWORD is not configured."
                );
                return;
            }

            User admin = new User();
            admin.setFirstName("FlowPilot");
            admin.setLastName("Administrator");
            admin.setEmail(adminEmail);
            admin.setRole(UserRole.ADMIN);
            admin.setActive(true);
            admin.setPassword(passwordEncoder.encode(adminPassword));

            userRepository.save(admin);

            System.out.println("FlowPilot ADMIN account initialized.");
        };
    }

}
