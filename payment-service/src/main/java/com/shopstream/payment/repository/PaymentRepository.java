package com.shopstream.payment.repository;

import com.shopstream.payment.model.Payment;
import com.shopstream.payment.model.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    Optional<Payment> findByOrderId(UUID orderId);
    List<Payment> findByCustomerEmail(String email);
    List<Payment> findByStatus(PaymentStatus status);
}