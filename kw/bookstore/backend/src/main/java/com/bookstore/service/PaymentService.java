package com.bookstore.service;

import com.bookstore.dto.PaymentRequest;
import com.bookstore.entity.Order;
import com.bookstore.entity.Payment;
import com.bookstore.exception.PaymentException;
import com.bookstore.exception.ResourceNotFoundException;
import com.bookstore.repository.OrderRepository;
import com.bookstore.repository.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;

    public PaymentService(PaymentRepository paymentRepository, OrderRepository orderRepository) {
        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public Payment processPayment(PaymentRequest request) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getStatus().equals("PENDING")) {
            throw new PaymentException("Order is not in PENDING state");
        }

        // Mock payment gateway logic: decline if amount is exactly 0.01
        if (request.getAmount().doubleValue() == 0.01) {
            throw new PaymentException("Payment declined by mock gateway");
        }

        // Deduct stock upon successful payment
        for (com.bookstore.entity.OrderItem item : order.getItems()) {
            com.bookstore.entity.Book book = item.getBook();
            if (book.getStockQuantity() < item.getQuantity()) {
                throw new PaymentException("Not enough stock for book: " + book.getTitle());
            }
            book.setStockQuantity(book.getStockQuantity() - item.getQuantity());
            // No need to explicitly save book because it's managed in the transaction, but we can to be safe
        }

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(request.getAmount());
        payment.setStatus("SUCCESS");
        payment.setTransactionId("TXN-" + UUID.randomUUID().toString());

        order.setStatus("PAID");
        orderRepository.save(order);

        return paymentRepository.save(payment);
    }
}
