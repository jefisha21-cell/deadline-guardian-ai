'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { subscribeToUserTasks } from '@/lib/firestore'
import type { Task } from '@/lib/types'

export function useTasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setTasks([])
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = subscribeToUserTasks(user.uid, (t) => {
      setTasks(t)
      setLoading(false)
    })
    return unsubscribe
  }, [user])

  const pendingTasks = tasks.filter(t => t.status !== 'completed')
  const completedTasks = tasks.filter(t => t.status === 'completed')
  const criticalTasks = tasks.filter(t => t.riskLabel === 'Critical' && t.status !== 'completed')
  const overdueTasks = tasks.filter(t => {
    const deadline = new Date(t.deadline)
    return deadline < new Date() && t.status !== 'completed'
  })

  return { tasks, pendingTasks, completedTasks, criticalTasks, overdueTasks, loading }
}
