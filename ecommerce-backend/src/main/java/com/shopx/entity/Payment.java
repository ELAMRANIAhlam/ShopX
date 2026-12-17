package com.shopx.entity;
import jakarta.persistence.*; import lombok.*; import java.math.BigDecimal; import java.time.Instant;
@Entity @Table(name="payments") @Getter @Setter @NoArgsConstructor
public class Payment { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @OneToOne(fetch=FetchType.LAZY) @JoinColumn(name="order_id",nullable=false,unique=true) private Order order; private String provider; private String status; @Column(name="transaction_id") private String transactionId; @Column(nullable=false,precision=12,scale=2) private BigDecimal amount; @Column(name="created_at",nullable=false) private Instant createdAt=Instant.now(); }
