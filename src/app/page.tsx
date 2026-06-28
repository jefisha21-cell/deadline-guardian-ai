'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import LoginPage from '@/components/LoginPage'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard')
  }, [user, loading, router])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, margin: '0 auto 16px', borderRadius: '50%',
          background: 'linear-gradient(135deg,#1a73e8,#4285f4)', display: 'flex',
          alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#fff', fontSize: 22 }}>⚡</span>
        </div>
        <p style={{ color: 'var(--text-sec)' }}>Loading...</p>
      </div>
    </div>
  )

  return <LoginPage />
}
