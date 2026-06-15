package edu.forum.discussion.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class AuthDtos {
  public record RegisterRequest(
      @NotBlank @Size(min = 3, max = 60) String username,
      @NotBlank @Email String email,
      @NotBlank @Size(min = 6, max = 120) String password) {}

  public record LoginRequest(
      @NotBlank String username,
      @NotBlank String password) {}

  public record UserResponse(Long id, String username, String email, String role, Instant createdAt) {}

  public record LoginResponse(String token, UserResponse user) {}
}
