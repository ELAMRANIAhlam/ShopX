package com.shopx.entity;
import jakarta.persistence.*; import lombok.*; import java.time.Instant;
@Entity @Table(name="refresh_tokens") @Getter @Setter @NoArgsConstructor
public class RefreshToken { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @ManyToOne(fetch=FetchType.LAZY) private User user; @Column(name="token_hash",nullable=false,unique=true) private String tokenHash; @Column(name="expires_at",nullable=false) private Instant expiresAt; private boolean revoked; }
