interface Props {
  total: number
  completed: number
  critical: number
  overdue: number
}

export default function StatsRow({ total, completed, critical, overdue }: Props) {
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0

  const stats = [
    { label: 'Total Tasks', value: total, icon: '📋', color: 'var(--g-blue)', bg: 'var(--g-blue-lt)' },
    { label: 'Completed', value: completed, icon: '✅', color: 'var(--g-green)', bg: 'var(--g-grn-lt)' },
    { label: 'Critical', value: critical, icon: '🚨', color: 'var(--g-red)', bg: 'var(--g-red-lt)' },
    { label: 'Overdue', value: overdue, icon: '⏰', color: 'var(--g-orange)', bg: 'var(--g-org-lt)' },
    { label: 'Completion', value: `${rate}%`, icon: '📈', color: '#7c4dff', bg: '#ede7f6' },
  ]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: 14
    }}>
      {stats.map(s => (
        <div key={s.label} className="card" style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12, background: s.bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0
          }}>{s.icon}</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>{s.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
