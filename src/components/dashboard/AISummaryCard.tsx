'use client'
import { useState, useEffect } from 'react'
import type { Task } from '@/lib/types'

interface Props {
  tasks: Task[]
  completedCount: number
}

interface Summary {
  greeting: string
  topPriority: string
  riskAlert: string | null
  completionRate: number
  nudge: string
  overwhelmLevel: 'calm' | 'busy' | 'stressed' | 'overwhelmed'
  suggestedFocus: string
}

const overwhelmConfig = {
  calm:       { icon: '😌', color: 'var(--g-green)',  label: 'Calm' },
  busy:       { icon: '💼', color: 'var(--g-blue)',   label: 'Busy' },
  stressed:   { icon: '😤', color: 'var(--g-orange)', label: 'Stressed' },
  overwhelmed:{ icon: '🤯', color: 'var(--g-red)',    label: 'Overwhelmed' },
}

export default function AISummaryCard({ tasks, completedCount }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)

  const fetchSummary = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, completedCount, totalCount: tasks.length + completedCount })
      })
      const data = await res.json()
      if (!data.error) {
        setSummary(data)
        setLastRefresh(new Date())
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (tasks.length >= 0) fetchSummary()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cfg = summary ? overwhelmConfig[summary.overwhelmLevel] : null

  return (
    <div className="card" style={{
      padding: '20px 22px',
      background: 'linear-gradient(135deg, #f8f9ff 0%, #e8f0fe 100%)',
      border: '1px solid #c6d4f5'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>✨</span>
          <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--g-blue)' }}>AI Daily Summary</span>
          <span style={{
            fontSize: 11, padding: '2px 7px', borderRadius: 10,
            background: 'var(--g-blue)', color: '#fff', fontWeight: 600
          }}>Gemini</span>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={fetchSummary}
          disabled={loading}
          style={{ fontSize: 12, color: 'var(--g-blue)' }}
        >
          {loading ? '⟳ Thinking...' : '↻ Refresh'}
        </button>
      </div>

      {loading && !summary ? (
        <div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 16, marginBottom: 8, borderRadius: 6, width: `${80 - i * 10}%` }} />
          ))}
        </div>
      ) : summary ? (
        <div>
          {summary.riskAlert && (
            <div style={{
              background: 'var(--crit-bg)', border: '1px solid #f5c6c2',
              borderRadius: 8, padding: '8px 12px', marginBottom: 12,
              fontSize: 13, color: 'var(--g-red)', display: 'flex', gap: 8
            }}>
              <span>🚨</span><span>{summary.riskAlert}</span>
            </div>
          )}
          <p style={{ fontSize: 15, marginBottom: 10, fontWeight: 500 }}>{summary.greeting}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
            <div style={{ background: 'var(--surface)', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-sec)', fontWeight: 600, marginBottom: 4 }}>TOP PRIORITY</div>
              <div style={{ fontSize: 13 }}>{summary.topPriority}</div>
            </div>
            <div style={{ background: 'var(--surface)', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-sec)', fontWeight: 600, marginBottom: 4 }}>FOCUS TODAY</div>
              <div style={{ fontSize: 13 }}>{summary.suggestedFocus}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {cfg && (
              <span style={{
                fontSize: 12, fontWeight: 600, color: cfg.color,
                background: 'var(--surface)', padding: '4px 10px', borderRadius: 12,
                border: `1px solid ${cfg.color}20`
              }}>
                {cfg.icon} {cfg.label}
              </span>
            )}
            <span style={{ fontSize: 13, color: 'var(--text-sec)', flex: 1 }}>💡 {summary.nudge}</span>
          </div>
          {lastRefresh && (
            <div style={{ fontSize: 11, color: 'var(--text-ter)', marginTop: 8 }}>
              Updated {lastRefresh.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          )}
        </div>
      ) : (
        <p style={{ color: 'var(--text-sec)', fontSize: 14 }}>Click refresh to get your AI daily briefing.</p>
      )}
    </div>
  )
}
