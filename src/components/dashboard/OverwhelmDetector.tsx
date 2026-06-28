import type { Task } from '@/lib/types'

interface Props { tasks: Task[] }

function detectOverwhelm(tasks: Task[]): {
  level: 'calm' | 'busy' | 'stressed' | 'overwhelmed'
  score: number
  message: string
} {
  const critical = tasks.filter(t => t.riskLabel === 'Critical').length
  const atRisk   = tasks.filter(t => t.riskLabel === 'At Risk').length
  const total    = tasks.length

  const score = Math.min(100, critical * 25 + atRisk * 12 + Math.max(0, total - 5) * 3)

  if (score >= 75) return { level: 'overwhelmed', score, message: 'High task load detected. Consider delegating or dropping non-essentials.' }
  if (score >= 50) return { level: 'stressed',    score, message: 'You\'re juggling a lot. Focus on the top 3 priorities.' }
  if (score >= 25) return { level: 'busy',        score, message: 'Busy but manageable. Stay focused and take breaks.' }
  return { level: 'calm', score, message: 'Great load balance. Keep it up!' }
}

const config = {
  calm:       { icon: '😌', color: 'var(--g-green)',  bg: 'var(--g-grn-lt)',  label: 'Feeling Calm' },
  busy:       { icon: '💼', color: 'var(--g-blue)',   bg: 'var(--g-blue-lt)', label: 'Getting Busy' },
  stressed:   { icon: '😤', color: 'var(--g-orange)', bg: 'var(--g-org-lt)',  label: 'Under Stress' },
  overwhelmed:{ icon: '🤯', color: 'var(--g-red)',    bg: 'var(--crit-bg)',   label: 'Overwhelmed' },
}

export default function OverwhelmDetector({ tasks }: Props) {
  const { level, score, message } = detectOverwhelm(tasks)
  const cfg = config[level]

  return (
    <div className="card" style={{ padding: '18px 20px', background: cfg.bg, border: `1px solid ${cfg.color}20` }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: 'var(--text-sec)' }}>
        OVERWHELM DETECTOR
      </h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <span style={{ fontSize: 32 }}>{cfg.icon}</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: cfg.color }}>{cfg.label}</div>
          <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>Load score: {score}/100</div>
        </div>
      </div>
      {/* Bar */}
      <div style={{ height: 8, background: 'rgba(255,255,255,0.6)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 }}>
        <div style={{
          height: '100%', background: cfg.color, borderRadius: 4,
          width: `${score}%`, transition: 'width 0.6s ease'
        }} />
      </div>
      <p style={{ fontSize: 12, color: cfg.color, fontWeight: 500 }}>{message}</p>
    </div>
  )
}
