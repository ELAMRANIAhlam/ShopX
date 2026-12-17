package com.shopx.dto;
import jakarta.validation.constraints.*; import java.math.BigDecimal; import java.time.Instant; import java.util.*;
public final class ApiDtos { private ApiDtos(){}
 public record AuthRequest(@Email @NotBlank String email,@NotBlank String password){}
 public record RegisterRequest(@NotBlank String fullName,@Email @NotBlank String email,@Size(min=6) String password){}
 public record RefreshRequest(@NotBlank String refreshToken){}
 public record AuthResponse(String token,String refreshToken,UserDto user){}
 public record UserDto(Long id,String email,String fullName,String phone,String address,String role,Instant createdAt){}
 public record ProfileRequest(String fullName,String phone,String address){}
 public record PasswordRequest(@NotBlank String currentPassword,@Size(min=6) String newPassword){}
 public record CategoryRequest(@NotBlank String name,String description,String image){}
 public record CategoryDto(Long id,String name,String description,String imageUrl){}
 public record ProductRequest(@NotBlank String name,String description,@NotNull @PositiveOrZero BigDecimal price,BigDecimal comparePrice,@PositiveOrZero Integer stock,Long categoryId,String brand,List<String> tags,List<String> images){}
 public record ProductDto(Long id,String name,String description,BigDecimal price,BigDecimal originalPrice,Integer stock,String brand,List<String> tags,CategoryDto category,List<String> images,BigDecimal averageRating,Integer reviewCount,Integer sold,Instant createdAt){}
 public record CartLine(Long productId,Integer quantity){}
 public record CartDto(List<CartItemDto> items,Integer totalItems,BigDecimal totalPrice){}
 public record CartItemDto(Long id,Long productId,ProductDto product,Integer quantity,BigDecimal price){}
 public record MergeCartRequest(List<CartLine> items){}
 public record AddressRequest(String label,@NotBlank String fullName,@NotBlank String phone,@NotBlank String address,@NotBlank String city,@NotBlank String postalCode,String country,Boolean isDefault){}
 public record AddressDto(Long id,String label,String fullName,String phone,String address,String city,String postalCode,String country,boolean isDefault){}
 public record CheckoutRequest(Long addressId,Map<String,Object> shippingAddress,List<CartLine> items,String paymentMethod,BigDecimal subtotal,BigDecimal shippingCost,BigDecimal total,Boolean saveAddress){}
 public record OrderItemDto(Long id,Long productId,String name,BigDecimal price,Integer quantity){}
 public record OrderDto(Long id,String status,String paymentMethod,String paymentStatus,BigDecimal subtotal,BigDecimal shippingCost,BigDecimal total,Object shippingAddress,List<OrderItemDto> items,Instant createdAt,UserDto user){}
 public record StatusRequest(@NotBlank String status){}
 public record ReviewRequest(@Min(1) @Max(5) Integer rating,String title,@NotBlank String comment){}
 public record ReviewDto(Long id,Long productId,Long userId,String userName,Integer rating,String title,String comment,Instant createdAt){}
 public record PageDto<T>(List<T> content,int page,int size,long totalElements,int totalPages,boolean first,boolean last){}
}
