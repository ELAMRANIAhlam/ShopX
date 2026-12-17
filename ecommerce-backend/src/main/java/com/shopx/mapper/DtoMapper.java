package com.shopx.mapper;
import com.shopx.dto.ApiDtos.*; import com.shopx.entity.*; import org.springframework.stereotype.Component; import java.util.*;
@Component public class DtoMapper {
 public UserDto user(User u){return new UserDto(u.getId(),u.getEmail(),u.getFullName(),u.getPhone(),u.getAddress(),u.getRole().name(),u.getCreatedAt());}
 public CategoryDto category(Category c){return c==null?null:new CategoryDto(c.getId(),c.getName(),c.getDescription(),c.getImageUrl());}
 public ProductDto product(Product p){return new ProductDto(p.getId(),p.getName(),p.getDescription(),p.getPrice(),p.getComparePrice(),p.getStock(),p.getBrand(),p.getTags()==null?List.of():Arrays.asList(p.getTags().split(",")),category(p.getCategory()),p.getImages().stream().map(ProductImage::getUrl).toList(),p.getAverageRating(),p.getReviewCount(),p.getSold(),p.getCreatedAt());}
 public AddressDto address(Address a){return new AddressDto(a.getId(),a.getLabel(),a.getFullName(),a.getPhone(),a.getStreet(),a.getCity(),a.getPostalCode(),a.getCountry(),a.isDefaultAddress());}
 public ReviewDto review(Review r){return new ReviewDto(r.getId(),r.getProduct().getId(),r.getUser().getId(),r.getUser().getFullName(),r.getRating(),r.getTitle(),r.getComment(),r.getCreatedAt());}
}
