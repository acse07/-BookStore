package com.bookstore.service;

import com.bookstore.dto.ReviewRequest;
import com.bookstore.dto.ReviewResponse;
import com.bookstore.entity.Book;
import com.bookstore.entity.Review;
import com.bookstore.entity.User;
import com.bookstore.exception.BadRequestException;
import com.bookstore.exception.ResourceNotFoundException;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.ReviewRepository;
import com.bookstore.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, BookRepository bookRepository, UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getBookReviews(Long bookId) {
        List<Review> reviews = reviewRepository.findReviewsForBook(bookId);
        return reviews.stream().map(this::toResponse).toList();
    }

    @Transactional
    public ReviewResponse addReview(String email, Long bookId, ReviewRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));

        if (reviewRepository.existsByBook_BookIdAndUser_UserId(bookId, user.getUserId())) {
            throw new BadRequestException("Вы уже оставили отзыв на эту книгу");
        }

        Review review = new Review();
        review.setUser(user);
        review.setBook(book);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        Review saved = reviewRepository.save(review);
        saved.setUser(user);
        return toResponse(saved);
    }

    private ReviewResponse toResponse(Review r) {
        String authorName = "Reader";
        if (r.getUser() != null) {
            User u = r.getUser();
            String fn = u.getFirstName() != null ? u.getFirstName() : "";
            String ln = u.getLastName() != null ? u.getLastName() : "";
            authorName = (fn + " " + ln).trim();
            if (authorName.isBlank()) {
                authorName = u.getEmail();
            }
        }
        return ReviewResponse.builder()
                .reviewId(r.getReviewId())
                .rating(r.getRating())
                .comment(r.getComment())
                .createdAt(r.getCreatedAt())
                .authorName(authorName)
                .build();
    }
}
