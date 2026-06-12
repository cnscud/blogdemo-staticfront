package com.cnscud.blog.controller.admin;

import com.cnscud.blog.service.admin.AdminCategoryService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/categories")
public class AdminCategoryController {
    private final AdminCategoryService adminCategoryService;

    public AdminCategoryController(AdminCategoryService adminCategoryService) {
        this.adminCategoryService = adminCategoryService;
    }

    @GetMapping
    public List<CategoryItem> listCategories() {
        return adminCategoryService.listCategories();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryItem createCategory(@RequestBody CategoryCommand command) {
        return adminCategoryService.createCategory(command);
    }

    @PutMapping("/{id}")
    public CategoryItem updateCategory(@PathVariable Long id, @RequestBody CategoryCommand command) {
        CategoryItem category = adminCategoryService.updateCategory(id, command);
        if (category == null) {
            throw new CategoryNotFoundException();
        }
        return category;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable Long id) {
        if (!adminCategoryService.deleteCategory(id)) {
            throw new CategoryNotFoundException();
        }
    }

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ResponseBody
    @org.springframework.web.bind.annotation.ExceptionHandler(IllegalArgumentException.class)
    public ErrorResponse handleIllegalArgument(IllegalArgumentException exception) {
        return new ErrorResponse(exception.getMessage());
    }

    public record CategoryCommand(String name, String slug) {
    }

    public record CategoryItem(Long id, String name, String slug) {
    }

    public record ErrorResponse(String message) {
    }

    @ResponseStatus(HttpStatus.NOT_FOUND)
    private static class CategoryNotFoundException extends RuntimeException {
    }
}
