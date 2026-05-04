package com.bookstore.repository;

import com.bookstore.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("""
           SELECT DISTINCT r FROM Review r
           LEFT JOIN FETCH r.user
           WHERE r.book.bookId = :bookId
           ORDER BY r.createdAt DESC
           """)
    List<Review> findReviewsForBook(@Param("bookId") Long bookId);

    @Query("""
           SELECT r.book.bookId AS bookId, AVG(r.rating) AS averageRating, COUNT(r) AS reviewCount
           FROM Review r WHERE r.book.bookId IN :ids GROUP BY r.book.bookId
           """)
    List<RatingSummary> summarizeByBookIds(@Param("ids") Collection<Long> ids);

    boolean existsByBook_BookIdAndUser_UserId(Long bookId, Long userId);

    interface RatingSummary {
        Long getBookId();

        Double getAverageRating();

        Long getReviewCount();
    }
}
