import type { Task } from '@/lib/types'

interface Props { tasks: Task[] }

export default function RiskMeter({ tasks }: Props) {
  const counts = {
    Safe:     tasks.filter(t => t.riskLabel === 'Safe').length,
    Watch:    tasks.filter(t => t.riskLabel === 'Watch').length,
    'At Risk':tasks.filter(t => t.riskLabel === 'At Risk').length,
    Critical: tasks.filter(t => t.riskLabel === 'Critical').length,
  }
  const total = tasks.length || 1

  const bars = [
    { label: 'Safe',    count: counts.Safe,     color: 'var(--safe)',    bg: 'var(--safe-bg)' },
    { label: 'Watch',   count: counts.Watch,    color: '#b06000',        bg: 'var(--watch-bg)' },
    { label: 'At Risk', count: counts['At Risk'],color: 'var(--atrisk)', bg: 'var(--atrisk-bg)' },
    { label: 'Critical',count: counts.Critical,  color: 'var(--critical)',bg: 'var(--crit-bg)' },
  ]

  return (
    <div className="card" style={{ padding: '18px 20px' }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-sec)' }}>RISK OVERVIEW</h3>
      {bars.map(b => (
        <div key={b.label} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: b.color }}>{b.label}</span>
            <span style={{ fontSize: 12, color: 'var(--text-sec)', fontWeight: 600 }}>{b.count}</span>
          </div>
          <div style={{ height: 6, background: 'var(--bg2)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 3,
              background: b.color,
              width: `${(b.count / total) * 100}%`,
              transition: 'width 0.5s ease'
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}
