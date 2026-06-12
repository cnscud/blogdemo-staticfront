package com.cnscud.blog.service.admin;

import com.cnscud.blog.controller.admin.AdminImageController.ImageItem;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class AdminImageService {
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;
    private static final List<String> ALLOWED_CONTENT_TYPES = List.of("image/png", "image/jpeg", "image/webp", "image/gif");
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private final Path uploadDir;

    public AdminImageService(@Value("${app.upload-dir:../frontend/public/uploads}") String uploadDir) {
        this.uploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    public List<ImageItem> listImages() {
        try {
            Files.createDirectories(uploadDir);
            return Files.list(uploadDir)
                .filter(Files::isRegularFile)
                .sorted(Comparator.reverseOrder())
                .map(path -> new ImageItem(path.getFileName().toString(), "/uploads/" + path.getFileName(), "![图片](" + "/uploads/" + path.getFileName() + ")", fileSize(path)))
                .toList();
        } catch (IOException exception) {
            throw new IllegalStateException("failed to list images", exception);
        }
    }

    public ImageItem uploadImage(MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("image file is required");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("image file is too large");
        }
        if (!ALLOWED_CONTENT_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException("unsupported image type");
        }
        try {
            Files.createDirectories(uploadDir);
            String extension = extension(file.getOriginalFilename());
            String filename = FORMATTER.format(LocalDateTime.now()) + "-" + Math.abs(file.getOriginalFilename().hashCode()) + extension;
            Path target = uploadDir.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            String url = "/uploads/" + filename;
            return new ImageItem(filename, url, "![图片](" + url + ")", file.getSize());
        } catch (IOException exception) {
            throw new IllegalStateException("failed to store image", exception);
        }
    }

    private long fileSize(Path path) {
        try {
            return Files.size(path);
        } catch (IOException exception) {
            return 0L;
        }
    }

    private String extension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return ".png";
        }
        return filename.substring(filename.lastIndexOf('.')).toLowerCase();
    }
}
