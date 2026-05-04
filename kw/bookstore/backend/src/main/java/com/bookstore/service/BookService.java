package com.bookstore.service;

import com.bookstore.dto.BookDTO;
import com.bookstore.dto.FavoriteItemResponse;
import com.bookstore.entity.Book;
import com.bookstore.entity.Category;
import com.bookstore.entity.WishList;
import com.bookstore.exception.ResourceNotFoundException;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.CategoryRepository;
import com.bookstore.repository.ReviewRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;

    public BookService(BookRepository bookRepository, CategoryRepository categoryRepository,
                       ReviewRepository reviewRepository) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
    }

    public Page<BookDTO> searchBooks(Long categoryId, String search, BigDecimal minPrice, BigDecimal maxPrice,
                                     Pageable pageable) {
        String q = normalizeSearch(search);
        Page<Book> page = bookRepository.searchBooksPaged(categoryId, q, minPrice, maxPrice, pageable);
        List<BookDTO> enriched = enrichWithRatings(page.getContent());
        return new org.springframework.data.domain.PageImpl<>(
                enriched,
                pageable,
                page.getTotalElements()
        );
    }

    public BookDTO getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));
        BookDTO dto = BookDTO.fromEntity(book);
        Map<Long, ReviewRepository.RatingSummary> summaries = loadRatingSummaries(List.of(id));
        applyRatingSummary(dto, summaries.get(id));
        return dto;
    }

    public BookDTO createBook(BookDTO dto) {
        Book book = new Book();
        mapDtoToEntity(dto, book);
        Book saved = bookRepository.save(book);
        return finalizeDto(saved);
    }

    public BookDTO updateBook(Long id, BookDTO dto) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));
        mapDtoToEntity(dto, book);
        Book saved = bookRepository.save(book);
        return finalizeDto(saved);
    }

    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));
        bookRepository.delete(book);
    }

    public List<FavoriteItemResponse> toFavoriteResponses(List<WishList> favorites) {
        if (favorites.isEmpty()) {
            return List.of();
        }
        List<Book> books = favorites.stream().map(WishList::getBook).toList();
        List<BookDTO> enriched = enrichWithRatings(books);
        Map<Long, BookDTO> byId = enriched.stream().collect(Collectors.toMap(BookDTO::getBookId, b -> b));
        return favorites.stream()
                .map(w -> FavoriteItemResponse.builder()
                        .favoriteId(w.getWishlistId())
                        .book(byId.get(w.getBook().getBookId()))
                        .build())
                .toList();
    }

    private BookDTO finalizeDto(Book saved) {
        BookDTO dto = BookDTO.fromEntity(saved);
        applyRatingSummary(dto, loadRatingSummaries(List.of(saved.getBookId())).get(saved.getBookId()));
        return dto;
    }

    private List<BookDTO> enrichWithRatings(List<Book> books) {
        if (books.isEmpty()) {
            return List.of();
        }
        Map<Long, ReviewRepository.RatingSummary> summaries = loadRatingSummaries(
                books.stream().map(Book::getBookId).toList()
        );
        return books.stream().map(b -> {
            BookDTO dto = BookDTO.fromEntity(b);
            applyRatingSummary(dto, summaries.get(b.getBookId()));
            return dto;
        }).toList();
    }

    private Map<Long, ReviewRepository.RatingSummary> loadRatingSummaries(List<Long> ids) {
        List<Long> nonNullIds = ids.stream().distinct().toList();
        if (nonNullIds.isEmpty()) {
            return Collections.emptyMap();
        }
        Map<Long, ReviewRepository.RatingSummary> map = new HashMap<>();
        for (ReviewRepository.RatingSummary summary : reviewRepository.summarizeByBookIds(nonNullIds)) {
            map.put(summary.getBookId(), summary);
        }
        return map;
    }

    private void applyRatingSummary(BookDTO dto, ReviewRepository.RatingSummary summary) {
        if (summary == null) {
            dto.setAverageRating(null);
            dto.setReviewCount(0L);
            return;
        }
        Double avg = summary.getAverageRating();
        dto.setAverageRating(avg == null ? null : Math.round(avg * 10.0) / 10.0);
        dto.setReviewCount(summary.getReviewCount());
    }

    private static String normalizeSearch(String search) {
        if (search == null || search.isBlank()) {
            return null;
        }
        return search.trim();
    }

    private void mapDtoToEntity(BookDTO dto, Book book) {
        book.setTitle(dto.getTitle());
        book.setAuthor(dto.getAuthor());
        book.setIsbn(dto.getIsbn());
        book.setPrice(dto.getPrice());
        book.setStockQuantity(dto.getStockQuantity());
        book.setDescription(dto.getDescription());
        book.setCoverImageUrl(dto.getCoverImageUrl());
        if (dto.getCategoryId() != null) {
            Category cat = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            book.setCategory(cat);
        } else {
            book.setCategory(null);
        }
    }
}
