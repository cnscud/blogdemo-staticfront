package com.cnscud.blog.controller.admin;

import com.cnscud.blog.service.admin.AdminImageService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/images")
public class AdminImageController {
    private final AdminImageService adminImageService;

    public AdminImageController(AdminImageService adminImageService) {
        this.adminImageService = adminImageService;
    }

    @GetMapping
    public List<ImageItem> listImages() {
        return adminImageService.listImages();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ImageItem uploadImage(@RequestPart("file") MultipartFile file) {
        return adminImageService.uploadImage(file);
    }

    public record ImageItem(String name, String url, String markdown, long size) {
    }
}
