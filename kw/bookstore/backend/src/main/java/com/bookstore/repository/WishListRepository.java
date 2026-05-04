package com.bookstore.repository;

import com.bookstore.entity.WishList;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishListRepository extends JpaRepository<WishList, Long> {
    List<WishList> findByUser_UserIdOrderByAddedAtDesc(Long userId);

    Optional<WishList> findByUser_UserIdAndBook_BookId(Long userId, Long bookId);

    boolean existsByUser_UserIdAndBook_BookId(Long userId, Long bookId);

    Optional<WishList> findByUser_EmailAndBook_BookId(String email, Long bookId);
}
