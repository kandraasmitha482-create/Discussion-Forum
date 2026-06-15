package edu.forum.discussion.controller;

import edu.forum.discussion.dto.AuthDtos.LoginRequest;
import edu.forum.discussion.dto.AuthDtos.LoginResponse;
import edu.forum.discussion.dto.AuthDtos.RegisterRequest;
import edu.forum.discussion.dto.AuthDtos.UserResponse;
import edu.forum.discussion.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  public UserResponse register(@Valid @RequestBody RegisterRequest request) {
    return authService.register(request);
  }

  @PostMapping("/login")
  public LoginResponse login(@Valid @RequestBody LoginRequest request) {
    return authService.login(request);
  }
}
