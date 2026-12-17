/**
 * CartContext.jsx — Contexte du panier d'achat
 * Fournit : items, totalItems, totalPrice, addToCart(), removeFromCart(),
 *           updateQuantity(), clearCart(), syncWithServer()
 * Stratégie : stockage local (localStorage) + sync serveur si connecté.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { cartService } from '../services/index'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart') || '[]') } catch { return [] }
  })
  const [loading, setLoading] = useState(false)

  /* ── Calculs dérivés ── */
  const cartItems = items.map((item) => ({ ...item, ...(item.product || {}), id: item.productId ?? item.product?.id ?? item.id, itemId: item.id, price: Number(item.price ?? item.product?.price ?? 0) }))
  const totalItems = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0)
  const totalPrice = cartItems.reduce((sum, i) => sum + i.price * Number(i.quantity || 0), 0)

  /* ── Sync serveur au login / démarrage ── */
  useEffect(() => {
    if (user) {
      syncWithServer()
    } else {
      // Pas connecté : charger depuis localStorage
      const saved = localStorage.getItem('cart')
      if (saved) {
        try { setItems(JSON.parse(saved)) } catch { /* ignore */ }
      }
    }
  }, [user])

  /* ── Sauvegarde locale à chaque changement (invités) ── */
  useEffect(() => {
    if (!user) {
      localStorage.setItem('cart', JSON.stringify(items))
    }
  }, [items, user])

  const syncWithServer = useCallback(async () => {
    setLoading(true)
    try {
      const guestItems = JSON.parse(localStorage.getItem('cart') || '[]')
      const { data } = guestItems.length ? await cartService.merge(guestItems.map((item) => ({ productId: item.productId ?? item.product?.id, quantity: item.quantity }))) : await cartService.get()
      setItems(data.items || data || [])
      localStorage.removeItem('cart')
    } catch (err) {
      console.warn('Impossible de synchroniser le panier', err)
    } finally {
      setLoading(false)
    }
  }, [])

  /* ── Ajouter au panier ── */
  const addToCart = useCallback(async (product, quantity = 1) => {
    if (user) {
      try {
        const { data } = await cartService.addItem(product.id, quantity)
        setItems(data.items)
        return
      } catch (err) {
        throw err
      }
    }
    // Mode invité : manipulation locale
    setItems((prev) => {
      const existing = prev.find((i) => (i.productId ?? i.product?.id ?? i.id) === product.id)
      if (existing) {
        return prev.map((i) =>
          (i.productId ?? i.product?.id ?? i.id) === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        )
      }
      return [
        ...prev,
        {
          id:        `local-${product.id}`,
          productId: product.id,
          product,
          price:     product.price,
          quantity,
        },
      ]
    })
  }, [user])

  /* ── Mettre à jour la quantité ── */
  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity < 1) return removeFromCart(itemId)
    if (user) {
      const { data } = await cartService.updateItem(itemId, quantity)
      setItems(data.items)
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.id === itemId || (i.productId ?? i.product?.id) === itemId ? { ...i, quantity } : i))
    )
  }, [user])

  /* ── Supprimer un article ── */
  const removeFromCart = useCallback(async (itemId) => {
    if (user) {
      const { data } = await cartService.removeItem(itemId)
      setItems(data.items)
      return
    }
    setItems((prev) => prev.filter((i) => i.id !== itemId && (i.productId ?? i.product?.id) !== itemId))
  }, [user])

  /* ── Vider le panier ── */
  const clearCart = useCallback(async () => {
    if (user) {
      await cartService.clear()
    }
    setItems([])
    localStorage.removeItem('cart')
  }, [user])

  return (
    <CartContext.Provider
      value={{
        items,
        cartItems,
        loading,
        totalItems,
        totalPrice,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        syncWithServer,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}

export default CartContext
