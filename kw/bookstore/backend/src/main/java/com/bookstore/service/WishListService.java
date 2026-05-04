package com.bookstore.service;

import com.bookstore.entity.Book;
import com.bookstore.entity.User;
import com.bookstore.entity.WishList;
import com.bookstore.exception.BadRequestException;
import com.bookstore.exception.ResourceNotFoundException;
import com.bookstore.repository.BookRepository;
import com.bookstore.repository.UserRepository;
import com.bookstore.repository.WishListRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class WishListService {

    private final WishListRepository wishListRepository;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;

    public WishListService(WishListRepository wishListRepository, UserRepository userRepository, BookRepository bookRepository) {
        this.wishListRepository = wishListRepository;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
    }

    @Transactional(readOnly = true)
    public List<WishList> getUserFavorites(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return wishListRepository.findByUser_UserIdOrderByAddedAtDesc(user.getUserId());
    }

    @Transactional
    public WishList addFavorite(String email, Map<String, Long> payload) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Long bookId = payload.get("bookId");
        if (bookId == null) {
            throw new BadRequestException("bookId is required");
        }
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));

        if (wishListRepository.existsByUser_UserIdAndBook_BookId(user.getUserId(), bookId)) {
            return wishListRepository.findByUser_UserIdAndBook_BookId(user.getUserId(), bookId)
                    .orElseThrow(() -> new ResourceNotFoundException("Favorite state inconsistent"));
        }

        WishList row = new WishList();
        row.setUser(user);
        row.setBook(book);
        return wishListRepository.save(row);
    }

    @Transactional
    public void removeFavoriteByWishlistId(String email, Long favoriteId) {
        WishList row = wishListRepository.findById(favoriteId)
                .orElseThrow(() -> new ResourceNotFoundException("Favorite not found"));

        User owner = row.getUser();
        if (owner == null || !owner.getEmail().equals(email)) {
            throw new SecurityException("Unauthorized to modify this favorite");
        }
        wishListRepository.delete(row);
    }

    @Transactional
    public void removeFavoriteByBookId(String email, Long bookId) {
        WishList row = wishListRepository.findByUser_EmailAndBook_BookId(email, bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Favorite not found"));
        wishListRepository.delete(row);
    }
}
