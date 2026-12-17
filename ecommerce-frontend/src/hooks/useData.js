/**
 * useData.js — Hook générique pour les appels API asynchrones
 * Gère automatiquement : loading, data, error, refetch
 *
 * Usage :
 *   const { data, loading, error, refetch } = useData(productService.getAll, { page: 0 })
 */
import { useState, useEffect, useCallback, useRef } from 'react'

/**
 * @param {Function} fetchFn  — fonction API à appeler (ex: productService.getAll)
 * @param {any}      params   — paramètres passés à fetchFn (objet, id, etc.)
 * @param {boolean}  immediate — lancer l'appel dès le montage (défaut: true)
 */
export function useData(fetchFn, params = undefined, immediate = true) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error,   setError]   = useState(null)

  // Référence stable pour éviter les appels en boucle
  const paramsRef = useRef(params)
  paramsRef.current = params

  const execute = useCallback(async (overrideParams) => {
    setLoading(true)
    setError(null)
    try {
      const callParams = overrideParams !== undefined ? overrideParams : paramsRef.current
      const response = await fetchFn(callParams)
      setData(response.data)
      return response.data
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Une erreur est survenue'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [fetchFn])

  useEffect(() => {
    if (immediate) {
      execute()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immediate])

  return { data, loading, error, refetch: execute }
}

/**
 * usePaginatedData — variante avec pagination intégrée
 */
export function usePaginatedData(fetchFn, initialParams = {}) {
  const [page,    setPage]    = useState(0)
  const [size]                = useState(initialParams.size || 10)
  const [filters, setFilters] = useState(initialParams)

  const params = { ...filters, page, size }
  const { data, loading, error, refetch } = useData(fetchFn, params)

  const goToPage    = (p) => setPage(p)
  const applyFilter = (newFilters) => {
    setFilters((f) => ({ ...f, ...newFilters }))
    setPage(0)
  }

  return { data, loading, error, refetch, page, goToPage, applyFilter }
}

export default useData