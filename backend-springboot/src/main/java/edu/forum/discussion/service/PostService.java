package edu.forum.discussion.service;

import edu.forum.discussion.dto.PostDtos.PostRequest;
import edu.forum.discussion.dto.PostDtos.PostResponse;
import edu.forum.discussion.entity.Category;
import edu.forum.discussion.entity.Post;
import edu.forum.discussion.entity.User;
import edu.forum.discussion.exception.ResourceNotFoundException;
import edu.forum.discussion.repository.PostRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PostService {
  private final PostRepository postRepository;
  private final UserService userService;
  private final CategoryService categoryService;

  public PostService(PostRepository postRepository, UserService userService, CategoryService categoryService) {
    this.postRepository = postRepository;
    this.userService = userService;
    this.categoryService = categoryService;
  }

  @Transactional(readOnly = true)
  public List<PostResponse> findAll() {
    return postRepository.findAll().stream().map(this::toResponse).toList();
  }

  @Transactional
  public PostResponse findById(Long id) {
    Post post = findEntity(id);
    post.setViews(post.getViews() + 1);
    return toResponse(post);
  }

  @Transactional
  public PostResponse create(PostRequest request) {
    Post post = new Post();
    apply(post, request);
    return toResponse(postRepository.save(post));
  }

  @Transactional
  public PostResponse update(Long id, PostRequest request) {
    Post post = findEntity(id);
    apply(post, request);
    return toResponse(post);
  }

  @Transactional
  public void delete(Long id) {
    Post post = findEntity(id);
    postRepository.delete(post);
  }

  private Post findEntity(Long id) {
    return postRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Post not found: " + id));
  }

  private void apply(Post post, PostRequest request) {
    User user = userService.findEntity(request.userId());
    Category category = categoryService.findEntity(request.categoryId());
    post.setTitle(request.title());
    post.setContent(request.content());
    post.setUser(user);
    post.setCategory(category);
  }

  private PostResponse toResponse(Post post) {
    return new PostResponse(
        post.getId(),
        post.getTitle(),
        post.getContent(),
        post.getViews(),
        post.getUser().getId(),
        post.getUser().getUsername(),
        post.getCategory().getId(),
        post.getCategory().getName(),
        post.getCreatedAt()
    );
  }
}
