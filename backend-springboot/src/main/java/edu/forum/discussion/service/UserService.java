package edu.forum.discussion.service;

import edu.forum.discussion.dto.UserDtos.UserRequest;
import edu.forum.discussion.dto.UserDtos.UserResponse;
import edu.forum.discussion.entity.User;
import edu.forum.discussion.exception.ResourceNotFoundException;
import edu.forum.discussion.repository.UserRepository;
import java.util.List;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
  private final UserRepository userRepository;
  private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

  public UserService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Transactional(readOnly = true)
  public List<UserResponse> findAll() {
    return userRepository.findAll().stream().map(this::toResponse).toList();
  }

  @Transactional(readOnly = true)
  public UserResponse findById(Long id) {
    return toResponse(findEntity(id));
  }

  public User findEntity(Long id) {
    return userRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
  }

  @Transactional
  public UserResponse create(UserRequest request) {
    if (request.password() == null || request.password().isBlank()) {
      throw new IllegalArgumentException("Password is required");
    }
    User user = new User();
    apply(user, request);
    return toResponse(userRepository.save(user));
  }

  @Transactional
  public UserResponse update(Long id, UserRequest request) {
    User user = findEntity(id);
    apply(user, request);
    return toResponse(user);
  }

  @Transactional
  public void delete(Long id) {
    userRepository.delete(findEntity(id));
  }

  private void apply(User user, UserRequest request) {
    user.setUsername(request.username());
    user.setEmail(request.email());
    if (request.password() != null && !request.password().isBlank()) {
      user.setPasswordHash(passwordEncoder.encode(request.password()));
    }
    if (request.role() != null && !request.role().isBlank()) {
      String normalizedRole = request.role().trim().toUpperCase();
      if (!normalizedRole.equals("ADMIN") && !normalizedRole.equals("USER")) {
        throw new IllegalArgumentException("Role must be ADMIN or USER");
      }
      user.setRole(normalizedRole);
    }
  }

  private UserResponse toResponse(User user) {
    return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole(), user.getCreatedAt());
  }
}
