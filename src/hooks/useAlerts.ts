'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { subscribeToAlerts, markAlertRead } from '@/lib/firestore'
import type { Alert } from '@/lib/types'

export function useAlerts() {
  const { user } = useAuth()
  const [alerts, setAlerts] = useState<Alert[]>([])

  useEffect(() => {
    if (!user) return
    const unsubscribe = subscribeToAlerts(user.uid, setAlerts)
    return unsubscribe
  }, [user])

  const dismissAlert = async (id: string) => {
    await markAlertRead(id)
    setAlerts(prev => prev.filter(a => a.id !== id))
  }

  return { alerts, unreadCount: alerts.length, dismissAlert }
}
