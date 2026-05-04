package com.bookstore.dto;

import com.bookstore.entity.Book;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BookDTO {
    private Long bookId;
    private Long categoryId;
    private String categoryName;
    private String title;
    private String author;
    private String isbn;
    private BigDecimal price;
    private Integer stockQuantity;
    private String description;
    private String coverImageUrl;

    /** Average rating from reviews (1–5); null when no reviews. */
    private Double averageRating;
    /** Total number of reviews. */
    private Long reviewCount;

    public static BookDTO fromEntity(Book book) {
        BookDTO dto = new BookDTO();
        dto.setBookId(book.getBookId());
        if (book.getCategory() != null) {
            dto.setCategoryId(book.getCategory().getCategoryId());
            dto.setCategoryName(book.getCategory().getName());
        }
        dto.setTitle(book.getTitle());
        dto.setAuthor(book.getAuthor());
        dto.setIsbn(book.getIsbn());
        dto.setPrice(book.getPrice());
        dto.setStockQuantity(book.getStockQuantity());
        dto.setDescription(book.getDescription());
        dto.setCoverImageUrl(book.getCoverImageUrl());
        dto.setAverageRating(null);
        dto.setReviewCount(0L);
        return dto;
    }
}
