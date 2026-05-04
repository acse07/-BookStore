package com.bookstore.controller;

import com.bookstore.dto.FavoriteItemResponse;
import com.bookstore.entity.WishList;
import com.bookstore.service.BookService;
import com.bookstore.service.WishListService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final WishListService wishListService;
    private final BookService bookService;

    public FavoriteController(WishListService wishListService, BookService bookService) {
        this.wishListService = wishListService;
        this.bookService = bookService;
    }

    @GetMapping
    public ResponseEntity<List<FavoriteItemResponse>> list(Authentication authentication) {
        List<WishList> rows = wishListService.getUserFavorites(authentication.getName());
        return ResponseEntity.ok(bookService.toFavoriteResponses(rows));
    }

    @PostMapping
    public ResponseEntity<WishList> add(Authentication authentication, @RequestBody Map<String, Long> payload) {
        return ResponseEntity.ok(wishListService.addFavorite(authentication.getName(), payload));
    }

    @DeleteMapping("/by-book/{bookId}")
    public ResponseEntity<Void> removeByBook(@PathVariable Long bookId, Authentication authentication) {
        wishListService.removeFavoriteByBookId(authentication.getName(), bookId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{favoriteId:\\d+}")
    public ResponseEntity<Void> remove(@PathVariable Long favoriteId, Authentication authentication) {
        wishListService.removeFavoriteByWishlistId(authentication.getName(), favoriteId);
        return ResponseEntity.ok().build();
    }
}
