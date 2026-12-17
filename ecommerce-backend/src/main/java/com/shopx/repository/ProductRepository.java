package com.shopx.repository;
import com.shopx.entity.*; import org.springframework.data.domain.*; import org.springframework.data.jpa.repository.*; import org.springframework.data.repository.query.Param; import java.util.*;
public interface ProductRepository extends JpaRepository<Product,Long>{
 @Query("select p from Product p where (:q is null or lower(p.name) like lower(concat('%',:q,'%')) or lower(coalesce(p.description,'')) like lower(concat('%',:q,'%'))) and (:categoryId is null or p.category.id=:categoryId) and (:minPrice is null or p.price>=:minPrice) and (:maxPrice is null or p.price<=:maxPrice) and (:minRating is null or p.averageRating>=:minRating) and (:available is null or (:available=true and p.stock>0) or (:available=false))") Page<Product> search(@Param("q") String q,@Param("categoryId") Long categoryId,@Param("minPrice") java.math.BigDecimal minPrice,@Param("maxPrice") java.math.BigDecimal maxPrice,@Param("minRating") java.math.BigDecimal minRating,@Param("available") Boolean available,Pageable pageable);
 List<Product> findTop5ByStockLessThanOrderByStockAsc(Integer threshold); 
}
