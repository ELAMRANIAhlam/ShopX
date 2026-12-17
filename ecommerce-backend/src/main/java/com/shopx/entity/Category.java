package com.shopx.entity;
import jakarta.persistence.*; import lombok.*;
@Entity @Table(name="categories") @Getter @Setter @NoArgsConstructor
public class Category { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @Column(nullable=false,unique=true) private String name; private String description; @Column(name="image_url") private String imageUrl; }
