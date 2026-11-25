import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pawsy_token') || sessionStorage.getItem('pawsy_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const getError = (err) =>
  err.response?.data?.message || "Something went wrong. Please check your connection and try again."

export default api