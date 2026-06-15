package edu.forum.discussion.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class UserDtos {
  public record UserRequest(
      @NotBlank @Size(min = 3, max = 60) String username,
      @NotBlank @Email String email,
      @Size(min = 6, max = 120) String password,
      String role) {}

  public record UserResponse(Long id, String username, String email, String role, Instant createdAt) {}
}
