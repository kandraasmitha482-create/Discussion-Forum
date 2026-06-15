package edu.forum.discussion.controller;

import edu.forum.discussion.dto.PostDtos.PostRequest;
import edu.forum.discussion.dto.PostDtos.PostResponse;
import edu.forum.discussion.service.PostService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/posts")
public class PostController {
  private final PostService postService;

  public PostController(PostService postService) {
    this.postService = postService;
  }

  @GetMapping
  public List<PostResponse> findAll() {
    return postService.findAll();
  }

  @GetMapping("/{id}")
  public PostResponse findById(@PathVariable Long id) {
    return postService.findById(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public PostResponse create(@Valid @RequestBody PostRequest request) {
    return postService.create(request);
  }

  @PutMapping("/{id}")
  public PostResponse update(@PathVariable Long id, @Valid @RequestBody PostRequest request) {
    return postService.update(id, request);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable Long id) {
    postService.delete(id);
  }
}
