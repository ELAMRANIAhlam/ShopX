import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use((response) => response, async (error) => {
  const request = error.config
  const isAuthRequest = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh'].some((path) => request?.url?.includes(path))
  const refreshToken = localStorage.getItem('refreshToken')

  if (error.response?.status !== 401 || !request || request._retry || isAuthRequest || !refreshToken) {
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') window.location.assign('/login')
    }
    return Promise.reject(error)
  }

  request._retry = true
  try {
    const { data } = await axios.post(`${BASE_URL}/api/auth/refresh`, { refreshToken }, { timeout: 15000 })
    const token = data.token ?? data.accessToken
    if (!token) throw new Error('No access token returned by refresh endpoint.')
    localStorage.setItem('token', token)
    if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken)
    request.headers.Authorization = `Bearer ${token}`
    return api(request)
  } catch (refreshError) {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    if (window.location.pathname !== '/login') window.location.assign('/login')
    return Promise.reject(refreshError)
  }
})

export default api
