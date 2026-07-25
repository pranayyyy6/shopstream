package com.shopstream.payment.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import com.shopstream.payment.dto.*;
import com.shopstream.payment.event.OrderEvent;
import com.shopstream.payment.event.PaymentEvent;
import com.shopstream.payment.model.Payment;
import com.shopstream.payment.model.PaymentMethod;
import com.shopstream.payment.model.PaymentStatus;
import com.shopstream.payment.repository.PaymentRepository;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final RazorpayClient razorpayClient;

    @Value("${razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${razorpay.key-secret}")
    private String razorpayKeySecret;

    public PaymentService(
            PaymentRepository paymentRepository,
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper,
            @Value("${razorpay.key-id}") String keyId,
            @Value("${razorpay.key-secret}") String keySecret
    ) throws RazorpayException {
        this.paymentRepository = paymentRepository;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.razorpayKeyId = keyId;
        this.razorpayKeySecret = keySecret;
        this.razorpayClient = new RazorpayClient(keyId, keySecret);
    }

    /*
     * Called by Kafka consumer when order.created event arrives.
     * Simulates automatic payment processing.
     * 90% success rate for demo purposes.
     */
    @Transactional
    public void processPaymentForOrder(OrderEvent event) {
        String traceId = MDC.get("traceId");

        log.info("💳 PAYMENT PROCESSING — traceId={} orderId={} amount={} customer={}",
                traceId,
                event.getOrderId(),
                event.getTotalAmount(),
                event.getCustomerEmail());

        // Idempotency check — don't process same order twice
        Optional<Payment> existing =
                paymentRepository.findByOrderId(event.getOrderId());
        if (existing.isPresent()) {
            log.warn("💳 DUPLICATE PAYMENT DETECTED — orderId={} — skipping",
                    event.getOrderId());
            return;
        }

        // Create payment record in PROCESSING state
        Payment payment = Payment.builder()
                .orderId(event.getOrderId())
                .customerEmail(event.getCustomerEmail())
                .amount(event.getTotalAmount())
                .status(PaymentStatus.PROCESSING)
                .paymentMethod(PaymentMethod.CARD)
                .maskedCard("**** **** **** 4242")
                .build();

        payment = paymentRepository.save(payment);

        log.info("💳 PAYMENT RECORD CREATED — paymentId={} orderId={}",
                payment.getId(), event.getOrderId());

        // Simulate payment gateway — 90% success
        boolean paymentSuccess = Math.random() > 0.1;

        if (paymentSuccess) {
            String txnId = "TXN" + UUID.randomUUID()
                    .toString().replace("-", "")
                    .substring(0, 12).toUpperCase();

            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setRazorpayPaymentId(txnId);
            payment.setProcessedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            log.info("💳 PAYMENT SUCCESS ✅ — orderId={} txnId={} amount={}",
                    event.getOrderId(), txnId, event.getTotalAmount());

            publishPaymentEvent(payment, "payment.completed", null);

        } else {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Insufficient funds");
            payment.setProcessedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            log.warn("💳 PAYMENT FAILED ❌ — orderId={} reason=Insufficient funds",
                    event.getOrderId());

            publishPaymentEvent(payment, "payment.failed",
                    "Insufficient funds");
        }
    }

    /*
     * Called by frontend after Razorpay checkout completes.
     * Verifies HMAC-SHA256 signature to confirm payment is authentic.
     */
    @Transactional
    public Payment verifyAndCompletePayment(
            VerifyPaymentRequest request) throws Exception {

        log.info("💳 PAYMENT VERIFY — orderId={} method={}",
                request.getOrderId(), request.getPaymentMethod());

        Payment payment = paymentRepository
                .findByOrderId(request.getOrderId())
                .orElseThrow(() -> new RuntimeException(
                        "Payment not found for order: " +
                                request.getOrderId()));

        // COD — no gateway verification needed
        if ("COD".equals(request.getPaymentMethod())) {
            log.info("💳 COD ORDER — orderId={}", request.getOrderId());
            return completeCODPayment(payment);
        }

        // Verify Razorpay signature
        JSONObject attributes = new JSONObject();
        attributes.put("razorpay_order_id",   request.getRazorpayOrderId());
        attributes.put("razorpay_payment_id", request.getRazorpayPaymentId());
        attributes.put("razorpay_signature",  request.getRazorpaySignature());

        boolean isValid = Utils.verifyPaymentSignature(
                attributes, razorpayKeySecret);

        if (isValid) {
            payment.setStatus(PaymentStatus.SUCCESS);
            payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
            payment.setRazorpaySignature(request.getRazorpaySignature());
            payment.setPaymentMethod(
                    PaymentMethod.valueOf(request.getPaymentMethod()));
            payment.setProcessedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            log.info("💳 PAYMENT VERIFIED ✅ — orderId={} paymentId={}",
                    request.getOrderId(), request.getRazorpayPaymentId());

            publishPaymentEvent(payment, "payment.completed", null);

        } else {
            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason("Signature verification failed");
            payment.setProcessedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            log.warn("💳 SIGNATURE INVALID ❌ — orderId={}",
                    request.getOrderId());

            publishPaymentEvent(payment, "payment.failed",
                    "Signature verification failed");
        }

        return payment;
    }

    @Transactional
    public CreateOrderResponse createRazorpayOrder(
            CreateOrderRequest request) throws RazorpayException {

        log.info("💳 RAZORPAY ORDER CREATE — orderId={} amount={}",
                request.getOrderId(), request.getAmount());

        long amountInPaise = request.getAmount()
                .multiply(BigDecimal.valueOf(100)).longValue();

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", request.getOrderId().toString());
        orderRequest.put("payment_capture", 1);

        Order razorpayOrder = razorpayClient.orders.create(orderRequest);
        String razorpayOrderId = razorpayOrder.get("id");

        log.info("💳 RAZORPAY ORDER CREATED — razorpayOrderId={} shopstreamOrderId={}",
                razorpayOrderId, request.getOrderId());

        Payment payment = Payment.builder()
                .orderId(request.getOrderId())
                .customerEmail(request.getCustomerEmail())
                .amount(request.getAmount())
                .status(PaymentStatus.PENDING)
                .razorpayOrderId(razorpayOrderId)
                .build();

        paymentRepository.save(payment);

        return CreateOrderResponse.builder()
                .razorpayOrderId(razorpayOrderId)
                .currency("INR")
                .amount(amountInPaise)
                .keyId(razorpayKeyId)
                .build();
    }

    private Payment completeCODPayment(Payment payment) {
        payment.setStatus(PaymentStatus.PENDING);
        payment.setPaymentMethod(PaymentMethod.COD);
        payment.setIsCOD(true);
        payment.setProcessedAt(LocalDateTime.now());
        paymentRepository.save(payment);

        log.info("💳 COD CONFIRMED — orderId={}", payment.getOrderId());

        publishPaymentEvent(payment, "payment.completed", null);
        return payment;
    }

    private void publishPaymentEvent(Payment payment,
                                     String topic,
                                     String failureReason) {
        try {
            PaymentEvent event = PaymentEvent.builder()
                    .paymentId(payment.getId())
                    .orderId(payment.getOrderId())
                    .customerEmail(payment.getCustomerEmail())
                    .amount(payment.getAmount())
                    .status(payment.getStatus().name())
                    .transactionId(payment.getRazorpayPaymentId() != null
                            ? payment.getRazorpayPaymentId()
                            : payment.getRazorpayPaymentId())
                    .failureReason(failureReason)
                    .occurredAt(LocalDateTime.now())
                    .build();

            String json = objectMapper.writeValueAsString(event);
            kafkaTemplate.send(topic, payment.getOrderId().toString(), json);

            log.info("💳 PAYMENT EVENT PUBLISHED → topic={} orderId={} status={}",
                    topic, payment.getOrderId(), payment.getStatus());

        } catch (Exception e) {
            log.error("❌ PAYMENT EVENT PUBLISH FAILED — orderId={} error={}",
                    payment.getOrderId(), e.getMessage());
        }
    }

    public Optional<Payment> getPaymentByOrderId(UUID orderId) {
        return paymentRepository.findByOrderId(orderId);
    }

    public List<Payment> getPaymentsByCustomer(String email) {
        return paymentRepository.findByCustomerEmail(email);
    }
}