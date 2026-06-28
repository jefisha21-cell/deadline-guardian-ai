'use client'
import { useAlerts } from '@/hooks/useAlerts'

interface Props { onClose: () => void }

export default function AlertsPanel({ onClose }: Props) {
  const { alerts, dismissAlert } = useAlerts()

  const typeIcon: Record<string, string> = {
    reminder: '🔔', risk_escalation: '⚠️', rescue: '🚨', nudge: '💡', completion: '✅'
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 999
    }}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        position: 'absolute', top: 70, right: 24, width: 380,
        background: 'var(--surface)', borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '14px 18px', borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <span style={{ fontWeight: 600, fontSize: 15 }}>Notifications</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--text-ter)' }}>✕</button>
        </div>

        <div style={{ maxHeight: 400, overflow: 'auto' }}>
          {alerts.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-sec)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
              <div>All caught up!</div>
            </div>
          ) : (
            alerts.map(alert => (
              <div key={alert.id} style={{
                padding: '12px 16px', borderBottom: '1px solid var(--bg2)',
                display: 'flex', gap: 10
              }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{typeIcon[alert.type] || '🔔'}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{alert.taskName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>{alert.message}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-ter)', marginTop: 4 }}>
                    {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <button
                  onClick={() => dismissAlert(alert.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-ter)', flexShrink: 0 }}
                >✕</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
