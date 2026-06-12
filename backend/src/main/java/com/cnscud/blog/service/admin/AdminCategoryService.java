package com.cnscud.blog.service.admin;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.cnscud.blog.controller.admin.AdminCategoryController.CategoryCommand;
import com.cnscud.blog.controller.admin.AdminCategoryController.CategoryItem;
import com.cnscud.blog.mapper.CategoryMapper;
import com.cnscud.blog.mapper.PostCategoryMapper;
import com.cnscud.blog.model.entity.Category;
import com.cnscud.blog.model.entity.PostCategory;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class AdminCategoryService {
    private final CategoryMapper categoryMapper;
    private final PostCategoryMapper postCategoryMapper;

    public AdminCategoryService(CategoryMapper categoryMapper, PostCategoryMapper postCategoryMapper) {
        this.categoryMapper = categoryMapper;
        this.postCategoryMapper = postCategoryMapper;
    }

    public List<CategoryItem> listCategories() {
        return categoryMapper.selectList(Wrappers.<Category>lambdaQuery().orderByAsc(Category::getName)).stream()
            .map(category -> new CategoryItem(category.getId(), category.getName(), category.getSlug()))
            .toList();
    }

    public CategoryItem createCategory(CategoryCommand command) {
        validate(command, null);
        Category category = new Category();
        category.setName(command.name().trim());
        category.setSlug(command.slug().trim());
        category.setCreatedAt(LocalDateTime.now());
        category.setUpdatedAt(LocalDateTime.now());
        categoryMapper.insert(category);
        return new CategoryItem(category.getId(), category.getName(), category.getSlug());
    }

    public CategoryItem updateCategory(Long id, CategoryCommand command) {
        Category category = categoryMapper.selectById(id);
        if (category == null) {
            return null;
        }
        validate(command, id);
        category.setName(command.name().trim());
        category.setSlug(command.slug().trim());
        category.setUpdatedAt(LocalDateTime.now());
        categoryMapper.updateById(category);
        return new CategoryItem(category.getId(), category.getName(), category.getSlug());
    }

    public boolean deleteCategory(Long id) {
        Category category = categoryMapper.selectById(id);
        if (category == null) {
            return false;
        }
        postCategoryMapper.delete(Wrappers.<PostCategory>lambdaQuery().eq(PostCategory::getCategoryId, id));
        categoryMapper.deleteById(id);
        return true;
    }

    private void validate(CategoryCommand command, Long currentId) {
        if (command.name() == null || command.name().isBlank()) {
            throw new IllegalArgumentException("category name is required");
        }
        if (command.slug() == null || command.slug().isBlank()) {
            throw new IllegalArgumentException("category slug is required");
        }
        Category existing = categoryMapper.selectOne(Wrappers.<Category>lambdaQuery().eq(Category::getSlug, command.slug().trim()));
        if (existing != null && !existing.getId().equals(currentId)) {
            throw new IllegalArgumentException("category slug already exists");
        }
    }
}
