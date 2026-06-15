package edu.forum.discussion.service;

import edu.forum.discussion.dto.AuthDtos.LoginRequest;
import edu.forum.discussion.dto.AuthDtos.LoginResponse;
import edu.forum.discussion.dto.AuthDtos.RegisterRequest;
import edu.forum.discussion.dto.AuthDtos.UserResponse;
import edu.forum.discussion.entity.User;
import edu.forum.discussion.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
  private final UserRepository userRepository;
  private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
  private final String jwtSecret = System.getenv().getOrDefault("JWT_SECRET", "dev-secret-change-me");

  public AuthService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Transactional
  public UserResponse register(RegisterRequest request) {
    if (userRepository.existsByUsername(request.username())) {
      throw new IllegalArgumentException("Username already exists");
    }
    if (userRepository.existsByEmail(request.email())) {
      throw new IllegalArgumentException("Email already exists");
    }
    User user = new User();
    user.setUsername(request.username());
    user.setEmail(request.email());
    user.setPasswordHash(passwordEncoder.encode(request.password()));
    user.setRole("USER");
    return toResponse(userRepository.save(user));
  }

  public LoginResponse login(LoginRequest request) {
    User user = userRepository.findByUsername(request.username())
        .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
    if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
      throw new IllegalArgumentException("Invalid credentials");
    }
    return new LoginResponse(createToken(user), toResponse(user));
  }

  private UserResponse toResponse(User user) {
    return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole(), user.getCreatedAt());
  }

  private String createToken(User user) {
    String header = base64Url("{\"alg\":\"HS256\",\"typ\":\"JWT\"}");
    long expiresAt = Instant.now().plusSeconds(60 * 60 * 8).getEpochSecond();
    String payload = base64Url(String.format(
        "{\"sub\":\"%d\",\"username\":\"%s\",\"role\":\"%s\",\"exp\":%d}",
        user.getId(), user.getUsername(), user.getRole(), expiresAt
    ));
    String signature = hmacSha256(header + "." + payload);
    return header + "." + payload + "." + signature;
  }

  private String base64Url(String value) {
    return Base64.getUrlEncoder().withoutPadding().encodeToString(value.getBytes(StandardCharsets.UTF_8));
  }

  private String hmacSha256(String value) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(jwtSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
    } catch (Exception ex) {
      throw new IllegalStateException("Unable to sign token", ex);
    }
  }
}
