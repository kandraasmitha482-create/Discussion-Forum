package edu.forum.discussion.repository;

import edu.forum.discussion.entity.Post;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PostRepository extends JpaRepository<Post, Long> {
  @Override
  @EntityGraph(attributePaths = {"user", "category"})
  List<Post> findAll();

  @Override
  @EntityGraph(attributePaths = {"user", "category"})
  Optional<Post> findById(Long id);
}
