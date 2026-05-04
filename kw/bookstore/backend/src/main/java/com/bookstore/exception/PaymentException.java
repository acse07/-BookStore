package com.bookstore.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.PAYMENT_REQUIRED) // HTTP 402
public class PaymentException extends RuntimeException {
    public PaymentException(String message) {
        super(message);
    }
}
