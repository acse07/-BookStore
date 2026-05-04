package com.bookstore.controller;

import com.bookstore.dto.ReviewRequest;
import com.bookstore.dto.ReviewResponse;
import com.bookstore.service.ReviewService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/{bookId}/reviews")
    public ResponseEntity<List<ReviewResponse>> getBookReviews(@PathVariable Long bookId) {
        return ResponseEntity.ok(reviewService.getBookReviews(bookId));
    }

    @PostMapping("/{bookId}/reviews")
    public ResponseEntity<ReviewResponse> addReview(Authentication authentication,
                                                  @PathVariable Long bookId,
                                                  @RequestBody ReviewRequest request) {
        return ResponseEntity.ok(reviewService.addReview(authentication.getName(), bookId, request));
    }
}
