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

    // Safety timeout — never show skeletons for more than 5 seconds
    const timeout = setTimeout(() => setLoading(false), 5000)

    const unsubscribe = subscribeToUserTasks(user.uid, (t) => {
      setTasks(t)
      setLoading(false)
      clearTimeout(timeout)
    })

    return () => {
      unsubscribe()
      clearTimeout(timeout)
    }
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
