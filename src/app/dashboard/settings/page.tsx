'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { getUser, upsertUser } from '@/lib/firestore'
import toast from 'react-hot-toast'
import type { UserProfile } from '@/lib/types'

export default function SettingsPage() {
  const { user, logout } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [prefs, setPrefs] = useState({
    workingHoursStart: '09:00',
    workingHoursEnd: '18:00',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    escalationThreshold: 70,
  })
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  useEffect(() => {
    if (!user) return
    getUser(user.uid).then(p => {
      setProfile(p)
      if (p?.preferences) setPrefs(p.preferences)
      setNotificationsEnabled(p?.notificationsEnabled || false)
      setLoading(false)
    })
  }, [user])

  const save = async () => {
    if (!user) return
    setSaving(true)
    try {
      await upsertUser({
        uid: user.uid,
        notificationsEnabled,
        preferences: prefs,
      })
      toast.success('Settings saved!')
    } catch (e: any) {
      toast.error('Save failed: ' + e.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div style={{ maxWidth: 600 }}>
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 60, marginBottom: 12, borderRadius: 10 }} />)}
    </div>
  )

  return (
    <div style={{ maxWidth: 640 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Settings</h1>
        <p style={{ color: 'var(--text-sec)', fontSize: 14, marginTop: 4 }}>Manage your account and notification preferences</p>
      </div>

      {/* Profile card */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 16 }}>ACCOUNT</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid var(--border)' }} />
          ) : (
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--g-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 22, fontWeight: 700 }}>
              {user?.displayName?.[0] || 'U'}
            </div>
          )}
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{user?.displayName || 'User'}</div>
            <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>{user?.email}</div>
            <div style={{ fontSize: 11, color: 'var(--text-ter)', marginTop: 4 }}>
              Signed in with Google · {profile?.calendarConnected ? '📅 Calendar connected' : '📅 Calendar not connected'}
            </div>
          </div>
        </div>
      </div>

      {/* Working hours */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 16 }}>WORKING HOURS</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>Start Time</label>
            <input
              type="time"
              value={prefs.workingHoursStart}
              onChange={e => setPrefs(p => ({ ...p, workingHoursStart: e.target.value }))}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>End Time</label>
            <input
              type="time"
              value={prefs.workingHoursEnd}
              onChange={e => setPrefs(p => ({ ...p, workingHoursEnd: e.target.value }))}
            />
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>Timezone</label>
          <input
            type="text"
            value={prefs.timezone}
            onChange={e => setPrefs(p => ({ ...p, timezone: e.target.value }))}
            placeholder="e.g. America/New_York"
          />
        </div>
      </div>

      {/* Escalation threshold */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 16 }}>RISK SETTINGS</div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 500 }}>Escalation Threshold</label>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--g-blue)' }}>{prefs.escalationThreshold}</span>
          </div>
          <input
            type="range"
            min={30}
            max={95}
            value={prefs.escalationThreshold}
            onChange={e => setPrefs(p => ({ ...p, escalationThreshold: Number(e.target.value) }))}
            style={{ width: '100%', accentColor: 'var(--g-blue)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-ter)', marginTop: 4 }}>
            <span>30 (more alerts)</span>
            <span>95 (only critical)</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 8 }}>
            Tasks with risk score above {prefs.escalationThreshold} will trigger escalation alerts.
          </p>
        </div>
      </div>

      {/* Notifications */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 16 }}>NOTIFICATIONS</div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
          <div style={{
            width: 44, height: 24, borderRadius: 12, position: 'relative', cursor: 'pointer',
            background: notificationsEnabled ? 'var(--g-blue)' : 'var(--border)', transition: 'background 0.2s'
          }} onClick={() => setNotificationsEnabled(!notificationsEnabled)}>
            <div style={{
              width: 18, height: 18, borderRadius: '50%', background: '#fff',
              position: 'absolute', top: 3, transition: 'left 0.2s',
              left: notificationsEnabled ? 23 : 3, boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
            }} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>Push Notifications</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
              Receive alerts for critical deadlines and risk escalations via FCM
            </div>
          </div>
        </label>
      </div>

      {/* Integrations */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 24 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 16 }}>INTEGRATIONS</div>
        {[
          { icon: '📅', name: 'Google Calendar', desc: 'Sync deadlines to your calendar', connected: profile?.calendarConnected },
          { icon: '✓', name: 'Google Tasks', desc: 'Sync tasks with Google Tasks', connected: false },
        ].map(integration => (
          <div key={integration.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--bg2)' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontSize: 22 }}>{integration.icon}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{integration.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{integration.desc}</div>
              </div>
            </div>
            <span style={{
              fontSize: 12, fontWeight: 600, padding: '4px 12px', borderRadius: 12,
              background: integration.connected ? 'var(--g-grn-lt)' : 'var(--bg2)',
              color: integration.connected ? 'var(--g-green)' : 'var(--text-ter)'
            }}>
              {integration.connected ? '✓ Connected' : 'Not connected'}
            </span>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={logout}
          style={{ color: 'var(--g-red)', borderRadius: 8 }}
        >
          Sign Out
        </button>
        <button className="btn btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
