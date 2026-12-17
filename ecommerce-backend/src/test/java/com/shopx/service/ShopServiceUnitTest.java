package com.shopx.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopx.dto.ApiDtos.*;
import com.shopx.entity.*;
import com.shopx.mapper.DtoMapper;
import com.shopx.repository.*;
import com.shopx.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ShopServiceUnitTest {
    @Mock UserRepository users; @Mock CategoryRepository categories; @Mock ProductRepository products;
    @Mock CartRepository carts; @Mock WishlistRepository wishlist; @Mock AddressRepository addresses;
    @Mock OrderRepository orders; @Mock ReviewRepository reviews; @Mock RefreshTokenRepository refreshTokens;
    @Mock PasswordEncoder encoder; @Mock JwtService jwt; @Mock DtoMapper mapper; @Mock ObjectMapper json; @Mock PaymentService payment;
    @InjectMocks ShopService service;

    @Test
    void loginRejectsAfterFiveBadPasswords() {
        User u = user(1L, "user@example.com");
        when(users.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(u));
        when(encoder.matches(anyString(), anyString())).thenReturn(false);
        AuthRequest request = new AuthRequest("user@example.com", "wrong");
        for (int i = 0; i < 5; i++) assertThrows(IllegalArgumentException.class, () -> service.login(request));
        IllegalArgumentException locked = assertThrows(IllegalArgumentException.class, () -> service.login(request));
        assertTrue(locked.getMessage().contains("Too many"));
        verify(encoder, times(5)).matches("wrong", "hash");
    }

    @Test
    void mergeCartAddsGuestLinesToExistingUserCart() {
        User u = user(2L, "merge@example.com");
        Product p = product(10L, 5);
        Cart cart = new Cart(); cart.setUser(u);
        when(users.findByEmailIgnoreCase("merge@example.com")).thenReturn(Optional.of(u));
        when(products.findById(10L)).thenReturn(Optional.of(p));
        when(carts.findByUserId(2L)).thenReturn(Optional.of(cart));
        when(carts.save(any(Cart.class))).thenAnswer(i -> i.getArgument(0));
        when(mapper.product(p)).thenReturn(productDto(p));
        CartDto result = service.mergeCart("merge@example.com", new MergeCartRequest(List.of(new CartLine(10L, 2))));
        assertEquals(2, result.totalItems());
        assertEquals(2, cart.getItems().get(0).getQuantity());
    }

    @Test
    void reviewRequiresPurchase() {
        User u = user(3L, "review@example.com"); Product p = product(11L, 3);
        when(users.findByEmailIgnoreCase("review@example.com")).thenReturn(Optional.of(u));
        when(products.findById(11L)).thenReturn(Optional.of(p));
        when(reviews.findByUserIdAndProductId(3L, 11L)).thenReturn(Optional.empty());
        when(orders.findByUserId(eq(3L), any(Pageable.class))).thenReturn(new PageImpl<>(List.of()));
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> service.addReview("review@example.com", 11L, new ReviewRequest(5, "Great", "text")));
        assertTrue(ex.getMessage().contains("purchased"));
        verify(reviews, never()).save(any());
    }

    @Test
    void duplicateReviewIsRejectedBeforePurchaseLookup() {
        User u = user(4L, "duplicate@example.com"); Product p = product(12L, 3);
        Review existing = new Review();
        when(users.findByEmailIgnoreCase("duplicate@example.com")).thenReturn(Optional.of(u));
        when(products.findById(12L)).thenReturn(Optional.of(p));
        when(reviews.findByUserIdAndProductId(4L, 12L)).thenReturn(Optional.of(existing));
        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> service.addReview("duplicate@example.com", 12L, new ReviewRequest(4, "Again", "text")));
        assertTrue(ex.getMessage().contains("already reviewed"));
        verify(orders, never()).findByUserId(anyLong(), any(Pageable.class));
    }

    @Test
    void cancellingOrderRestoresStock() throws Exception {
        User u = user(5L, "orders@example.com"); Product p = product(13L, 2);
        Order order = new Order(); order.setId(30L); order.setUser(u); order.setStatus(OrderStatus.PENDING);
        order.setPaymentMethod("cod"); order.setPaymentStatus("PENDING"); order.setSubtotal(BigDecimal.TEN);
        order.setShippingCost(BigDecimal.ZERO); order.setTotal(BigDecimal.TEN); order.setShippingAddress("{}");
        OrderItem item = new OrderItem(); item.setOrder(order); item.setProduct(p); item.setQuantity(2);
        item.setProductName(p.getName()); item.setPrice(BigDecimal.TEN); order.getItems().add(item);
        when(users.findByEmailIgnoreCase("orders@example.com")).thenReturn(Optional.of(u));
        when(orders.findByIdAndUserId(30L, 5L)).thenReturn(Optional.of(order));
        when(orders.save(order)).thenReturn(order);
        when(mapper.user(u)).thenReturn(new UserDto(5L, u.getEmail(), u.getFullName(), null, null, "USER", u.getCreatedAt()));
        service.cancel("orders@example.com", 30L);
        assertEquals(OrderStatus.CANCELLED, order.getStatus());
        assertEquals(4, p.getStock());
    }

    private static User user(Long id, String email) { User u = new User(); u.setId(id); u.setEmail(email); u.setPassword("hash"); u.setFullName("Test User"); u.setRole(Role.USER); return u; }
    private static Product product(Long id, int stock) { Product p = new Product(); p.setId(id); p.setName("Test product"); p.setPrice(BigDecimal.TEN); p.setStock(stock); p.setSold(0); return p; }
    private static ProductDto productDto(Product p) { return new ProductDto(p.getId(), p.getName(), null, p.getPrice(), null, p.getStock(), null, List.of(), null, List.of(), BigDecimal.ZERO, 0, p.getSold(), p.getCreatedAt()); }
}
