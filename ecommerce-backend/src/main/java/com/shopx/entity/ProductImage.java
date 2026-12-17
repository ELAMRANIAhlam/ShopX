package com.shopx.entity;
import jakarta.persistence.*; import lombok.*;
@Entity @Table(name="product_images") @Getter @Setter @NoArgsConstructor
public class ProductImage { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="product_id",nullable=false) private Product product; @Column(nullable=false) private String url; @Column(name="sort_order",nullable=false) private Integer sortOrder=0; }
