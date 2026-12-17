package com.shopx.entity;
import jakarta.persistence.*; import lombok.*; import java.time.Instant;
@Entity @Table(name="reviews",uniqueConstraints=@UniqueConstraint(columnNames={"user_id","product_id"})) @Getter @Setter @NoArgsConstructor
public class Review { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @ManyToOne(fetch=FetchType.LAZY) private User user; @ManyToOne(fetch=FetchType.LAZY) private Product product; private Integer rating; private String title; @Column(nullable=false,columnDefinition="text") private String comment; @Column(name="created_at",nullable=false) private Instant createdAt=Instant.now(); @Column(name="updated_at",nullable=false) private Instant updatedAt=Instant.now(); }
