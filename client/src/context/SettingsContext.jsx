import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/axios'

export const defaults = {
  contactEmail: 'hello@pawsy.com',
  phone: '+92 300 1234567',
  location: 'Lahore, Punjab, Pakistan',
  weekdayHours: 'Mon – Sat: 9:00 AM – 7:00 PM',
  sundayHours: 'Sunday: 10:00 AM – 4:00 PM',
  instagram: 'https://instagram.com',
  facebook: 'https://facebook.com',
  tiktok: 'https://tiktok.com',
  x: 'https://x.com',
}

const SettingsContext = createContext({ settings: defaults, loaded: false, setSettings: () => {} })

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaults)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    api.get('/settings')
      .then(({ data }) => setSettings({ ...defaults, ...data.settings }))
      .catch(() => {})
      .finally(() => setLoaded(true))
  }, [])

  return <SettingsContext.Provider value={{ settings, loaded, setSettings }}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)