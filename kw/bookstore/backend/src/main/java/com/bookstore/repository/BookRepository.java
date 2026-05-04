package com.bookstore.repository;

import com.bookstore.entity.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;

public interface BookRepository extends JpaRepository<Book, Long> {

    @Query("""
            SELECT b FROM Book b WHERE
              (:categoryId IS NULL OR b.category.categoryId = :categoryId) AND
              (:search IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(b.author) LIKE LOWER(CONCAT('%', :search, '%')) OR
               LOWER(b.isbn) LIKE LOWER(CONCAT('%', :search, '%'))) AND
              (:minPrice IS NULL OR b.price >= :minPrice) AND
              (:maxPrice IS NULL OR b.price <= :maxPrice)
            """)
    Page<Book> searchBooksPaged(
            @Param("categoryId") Long categoryId,
            @Param("search") String search,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            Pageable pageable
    );
}
