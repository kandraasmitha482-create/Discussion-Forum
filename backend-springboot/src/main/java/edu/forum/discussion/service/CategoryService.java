package edu.forum.discussion.service;

import edu.forum.discussion.dto.CategoryDtos.CategoryRequest;
import edu.forum.discussion.dto.CategoryDtos.CategoryResponse;
import edu.forum.discussion.entity.Category;
import edu.forum.discussion.exception.ResourceNotFoundException;
import edu.forum.discussion.repository.CategoryRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {
  private final CategoryRepository categoryRepository;

  public CategoryService(CategoryRepository categoryRepository) {
    this.categoryRepository = categoryRepository;
  }

  public List<CategoryResponse> findAll() {
    return categoryRepository.findAll().stream().map(this::toResponse).toList();
  }

  public Category findEntity(Long id) {
    return categoryRepository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
  }

  @Transactional
  public CategoryResponse create(CategoryRequest request) {
    if (categoryRepository.existsBySlug(request.slug())) {
      throw new IllegalArgumentException("Category slug already exists");
    }
    Category category = new Category();
    category.setName(request.name());
    category.setSlug(request.slug());
    category.setDescription(request.description());
    return toResponse(categoryRepository.save(category));
  }

  private CategoryResponse toResponse(Category category) {
    return new CategoryResponse(category.getId(), category.getName(), category.getSlug(), category.getDescription());
  }
}
