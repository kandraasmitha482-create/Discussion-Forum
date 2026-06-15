package edu.forum.discussion.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public class PostDtos {
  public record PostRequest(
      @NotBlank @Size(max = 180) String title,
      @NotBlank String content,
      @NotNull Long userId,
      @NotNull Long categoryId) {}

  public record PostResponse(
      Long id,
      String title,
      String content,
      int views,
      Long userId,
      String username,
      Long categoryId,
      String categoryName,
      Instant createdAt) {}
}
