import { createContext, useContext, useEffect, useState } from 'react'

const KEY = 'delta-padel-bookings-v1'
const Ctx = createContext(null)

export function StoreProvider({ children }) {
  const [bookings, setBookings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(bookings))
    } catch {
      
    }
  }, [bookings])

  const addBooking = (b) => setBookings((prev) => [b, ...prev])
  const setStatus = (code, status) =>
    setBookings((prev) => prev.map((b) => (b.code === code ? { ...b, status } : b)))
  const findBooking = (code) => bookings.find((b) => b.code === code)

  return (
    <Ctx.Provider value={{ bookings, addBooking, setStatus, findBooking }}>
      {children}
    </Ctx.Provider>
  )
}

export const useStore = () => useContext(Ctx)
