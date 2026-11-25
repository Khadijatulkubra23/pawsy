import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from './AuthContext'
import { useToast } from './ToastContext'

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [favorites, setFavorites] = useState([])
  const [loadedFor, setLoadedFor] = useState(null)
  const userId = user?._id

  useEffect(() => {
    if (!userId) {
      setFavorites([])
      setLoadedFor(null)
      return
    }
    let ignore = false
    api.get('/favorites')
      .then(({ data }) => !ignore && setFavorites(data.favorites))
      .catch(() => {})
      .finally(() => !ignore && setLoadedFor(userId))
    return () => { ignore = true }
  }, [userId])

  const ids = useMemo(() => new Set(favorites.map((f) => f.service._id)), [favorites])
  const loading = !!userId && loadedFor !== userId

  const add = (service) =>
    setFavorites((list) =>
      list.some((f) => f.service._id === service._id) ? list : [{ _id: `tmp-${service._id}`, service }, ...list]
    )
  const drop = (id) => setFavorites((list) => list.filter((f) => f.service._id !== id))

  const toggle = async (service) => {
    if (!userId) {
      navigate('/login', { state: { from: location.pathname + location.search } })
      return
    }
    const had = ids.has(service._id)
    if (had) drop(service._id)
    else add(service)

    try {
      if (had) await api.delete(`/favorites/${service._id}`)
      else await api.post('/favorites', { service: service._id })
      toast.success(had ? 'Removed from favorites' : 'Saved to favorites')
    } catch {
      if (had) add(service)
      else drop(service._id)
      toast.error("We couldn't update your favorites. Please try again.")
    }
  }

  return (
    <FavoritesContext.Provider value={{ favorites, loading, isFavorite: (id) => ids.has(id), toggle }}>
      {children}
    </FavoritesContext.Provider>
  )
}

export const useFavorites = () => useContext(FavoritesContext)