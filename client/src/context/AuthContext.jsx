import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)
const KEY = 'pawsy_token'

const clearToken = () => {
  localStorage.removeItem(KEY)
  sessionStorage.removeItem(KEY)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem(KEY) || sessionStorage.getItem(KEY)
    if (!token) {
      setLoading(false)
      return
    }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(clearToken)
      .finally(() => setLoading(false))
  }, [])

  const saveSession = ({ token, user }, remember) => {
    clearToken()
    const store = remember ? localStorage : sessionStorage
    store.setItem(KEY, token)
    setUser(user)
    return user
  }

  const login = async (email, password, remember = true) => {
    const { data } = await api.post('/auth/login', { email, password })
    return saveSession(data, remember)
  }

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form)
    return saveSession(data, true)
  }

  const logout = () => {
    clearToken()
    setUser(null)
  }

  const updateUser = (next) => setUser(next)

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)