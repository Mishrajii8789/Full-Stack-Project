package com.fullstack.lostFoundApplication.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.fullstack.lostFoundApplication.service.LostfoundUserService;

@Configuration
@EnableMethodSecurity
public class SystemConfig {

    // Read frontend URL from env var — supports both local and Netlify
    @Value("${app.frontend.url:http://localhost:3535}")
    private String frontendUrl;

    @Bean
    public DaoAuthenticationProvider authProvider(LostfoundUserService userService, PasswordEncoder encoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userService);
        provider.setPasswordEncoder(encoder);
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        // Allow local dev + production Netlify URL
        config.setAllowedOriginPatterns(Arrays.asList(
            "http://localhost:3000",
            "http://localhost:3535",
            frontendUrl,
            "https://*.netlify.app"   // covers all Netlify preview deploys
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, LostfoundUserService userService, PasswordEncoder encoder) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .authenticationProvider(authProvider(userService, encoder))
            .securityContext(context -> context.securityContextRepository(securityContextRepository()))
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/lostfound/login").permitAll()
                    .requestMatchers("/lostfound/register").permitAll()
                    .requestMatchers("/lostfound/logout").permitAll()
                    .requestMatchers("/uploads/**").permitAll()
                    .requestMatchers("/lostfound/uploads/**").permitAll()
                    .requestMatchers("/lostfound/zones").permitAll()
                    .requestMatchers("/lostfound/ws/**").permitAll()
                    .requestMatchers("/ws/**").permitAll()
                    .requestMatchers("/lostfound/trust/admin/**").hasRole("ADMIN")
                    .requestMatchers("/lostfound/trust/statistics").hasRole("ADMIN")
                    .requestMatchers("/lostfound/claims/pending").hasRole("ADMIN")
                    .requestMatchers("/lostfound/admin/**").hasRole("ADMIN")
                    .requestMatchers("/lostfound/**").authenticated()
                    .anyRequest().authenticated()
            )
            .logout(logout -> logout
                    .logoutUrl("/lostfound/logout")
                    .invalidateHttpSession(true)
                    .deleteCookies("JSESSIONID")
                    .logoutSuccessHandler((request, response, authentication) -> {
                        response.setStatus(200);
                        response.getWriter().write("Logout success");
                    })
            );
        return http.build();
    }
}
