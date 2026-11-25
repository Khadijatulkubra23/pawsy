import { useEffect, useState } from 'react'
import api, { getError } from '../api/axios'

export default function useAdminList(url, key) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(url)
      .then(({ data }) => setItems(data[key]))
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [url, key])

  return { items, setItems, loading, error }
}