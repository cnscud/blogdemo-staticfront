package com.cnscud.blog.controller.admin;

import com.cnscud.blog.model.dto.admin.AdminPostDetailDto;
import com.cnscud.blog.model.dto.admin.AdminPostListItemDto;
import com.cnscud.blog.service.admin.AdminPostService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/posts")
public class AdminPostController {
    private final AdminPostService adminPostService;

    public AdminPostController(AdminPostService adminPostService) {
        this.adminPostService = adminPostService;
    }

    @GetMapping
    public List<AdminPostListItemDto> listPosts() {
        return adminPostService.listPosts();
    }

    @GetMapping("/{id}")
    public AdminPostDetailDto getPost(@PathVariable Long id) {
        AdminPostDetailDto post = adminPostService.getPost(id);
        if (post == null) {
            throw new AdminPostNotFoundException();
        }
        return post;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminPostDetailDto createPost(@RequestBody AdminPostCommand command) {
        return adminPostService.createPost(command);
    }

    @PutMapping("/{id}")
    public AdminPostDetailDto updatePost(@PathVariable Long id, @RequestBody AdminPostCommand command) {
        AdminPostDetailDto post = adminPostService.updatePost(id, command);
        if (post == null) {
            throw new AdminPostNotFoundException();
        }
        return post;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePost(@PathVariable Long id) {
        if (!adminPostService.deletePost(id)) {
            throw new AdminPostNotFoundException();
        }
    }

    public record AdminPostCommand(
        String slug,
        String title,
        String description,
        String author,
        String status,
        List<String> categories,
        List<String> tags,
        String markdownContent
    ) {
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ResponseBody
    public ErrorResponse handleIllegalArgument(IllegalArgumentException exception) {
        return new ErrorResponse(exception.getMessage());
    }

    public record ErrorResponse(String message) {
    }

    @ResponseStatus(HttpStatus.NOT_FOUND)
    private static class AdminPostNotFoundException extends RuntimeException {
    }
}
