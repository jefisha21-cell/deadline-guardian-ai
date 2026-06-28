'use client'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import toast from 'react-hot-toast'

const features = [
  { icon: '🧠', title: 'AI Task Understanding', desc: 'Type naturally, Gemini extracts every detail' },
  { icon: '⚡', title: 'Risk Prediction', desc: 'Real-time scoring: Safe → Watch → At Risk → Critical' },
  { icon: '🗺️', title: 'Auto-generated Plans', desc: 'Subtasks, timeline, and focus blocks in seconds' },
  { icon: '🚨', title: 'Rescue Mode', desc: 'Emergency execution plan when you\'re falling behind' },
  { icon: '📊', title: 'Daily AI Summary', desc: 'Smart digest of your day with next best action' },
  { icon: '📅', title: 'Calendar Sync', desc: 'Deadlines flow into Google Calendar automatically' },
]

export default function LoginPage() {
  const { signInWithGoogle } = useAuth()
  const [loading, setLoading] = useState(false)

  const handleSignIn = async () => {
    setLoading(true)
    try {
      await signInWithGoogle()
    } catch {
      toast.error('Sign in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <header style={{
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg,#1a73e8,#4285f4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <span style={{ fontSize: 18 }}>⚡</span>
          </div>
          <span style={{ fontWeight: 700, fontSize: 18, color: 'var(--text-pri)' }}>Deadline Guardian</span>
          <span style={{
            fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10,
            background: 'var(--g-blue-lt)', color: 'var(--g-blue)', marginLeft: 4
          }}>AI</span>
        </div>
        <button className="btn btn-outline btn-sm" onClick={handleSignIn} disabled={loading}>
          Sign in
        </button>
      </header>

      {/* Hero */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '80px 24px 40px' }}>
        <div style={{ maxWidth: 640, textAlign: 'center', marginBottom: 60 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg,#1a73e8,#4285f4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 28px', boxShadow: '0 8px 32px rgba(26,115,232,0.28)'
          }}>
            <span style={{ fontSize: 38 }}>⚡</span>
          </div>
          <h1 style={{ fontSize: 42, fontWeight: 700, color: 'var(--text-pri)', lineHeight: 1.2, marginBottom: 16 }}>
            Never miss a deadline<br />
            <span style={{ color: 'var(--g-blue)' }}>that matters</span>
          </h1>
          <p style={{ fontSize: 18, color: 'var(--text-sec)', marginBottom: 36, lineHeight: 1.6 }}>
            Deadline Guardian AI understands your tasks, predicts risk, breaks work into steps,
            and activates Rescue Mode when you need it most — powered by Gemini.
          </p>
          <button
            className="btn btn-primary"
            style={{ fontSize: 16, padding: '14px 32px', borderRadius: 28 }}
            onClick={handleSignIn}
            disabled={loading}
          >
            {loading ? 'Signing in...' : (
              <>
                <GoogleIcon />
                Continue with Google
              </>
            )}
          </button>
          <p style={{ marginTop: 12, fontSize: 12, color: 'var(--text-ter)' }}>
            Free to use · No credit card required
          </p>
        </div>

        {/* Feature grid */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16, maxWidth: 900, width: '100%'
        }}>
          {features.map(f => (
            <div key={f.title} className="card" style={{ padding: '20px 22px' }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{f.icon}</div>
              <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-pri)' }}>{f.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Powered by */}
        <div style={{ marginTop: 56, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--text-ter)', fontWeight: 500 }}>POWERED BY</span>
          {['Gemini AI', 'Firebase', 'Firestore', 'Google Calendar', 'FCM'].map(t => (
            <span key={t} style={{
              padding: '5px 12px', borderRadius: 12, background: 'var(--surface)',
              border: '1px solid var(--border)', fontSize: 12, color: 'var(--text-sec)', fontWeight: 500
            }}>{t}</span>
          ))}
        </div>
      </main>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" style={{ marginRight: 4 }}>
      <path fill="#4285F4" d="M16.51 8H8.98v3h4.3c-.18 1-.74 1.48-1.6 2.04v2.01h2.6a7.8 7.8 0 002.38-5.88c0-.57-.05-.66-.15-1.18z"/>
      <path fill="#34A853" d="M8.98 17c2.16 0 3.97-.72 5.3-1.94l-2.6-2a4.8 4.8 0 01-7.18-2.54H1.83v2.07A8 8 0 008.98 17z"/>
      <path fill="#FBBC05" d="M4.5 10.52a4.8 4.8 0 010-3.04V5.41H1.83a8 8 0 000 7.18l2.67-2.07z"/>
      <path fill="#EA4335" d="M8.98 4.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 001.83 5.4L4.5 7.49a4.77 4.77 0 014.48-3.3z"/>
    </svg>
  )
}
