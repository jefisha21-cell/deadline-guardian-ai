'use client'
import Link from 'next/link'
import { formatDistanceToNow, isPast } from 'date-fns'
import type { Task } from '@/lib/types'
import { updateTask } from '@/lib/firestore'
import toast from 'react-hot-toast'

interface Props { task: Task }

const categoryIcons: Record<string, string> = {
  work: '💼', study: '📚', personal: '🙋', finance: '💰', health: '❤️', other: '📌'
}
const effortLabels: Record<string, string> = {
  quick: 'Quick (<2h)', moderate: 'Moderate (2-8h)', heavy: 'Heavy (1-3d)', massive: 'Massive (3d+)'
}

export default function TaskCard({ task }: Props) {
  const deadline = new Date(task.deadline)
  const isOverdue = isPast(deadline) && task.status !== 'completed'
  const timeLabel = isOverdue
    ? `Overdue by ${formatDistanceToNow(deadline)}`
    : `Due ${formatDistanceToNow(deadline, { addSuffix: true })}`

  const riskClass = `risk-${task.riskLabel.replace(' ', '-')}`

  const markComplete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    await updateTask(task.id, { status: 'completed', completedAt: new Date().toISOString() })
    toast.success(`"${task.name}" marked complete 🎉`)
  }

  return (
    <Link href={`/dashboard/tasks/${task.id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{
        padding: '14px 16px', marginBottom: 10, cursor: 'pointer',
        transition: 'box-shadow var(--transition), transform var(--transition)',
        borderLeft: `4px solid ${task.riskLabel === 'Critical' ? 'var(--critical)' : task.riskLabel === 'At Risk' ? 'var(--atrisk)' : task.riskLabel === 'Watch' ? 'var(--watch)' : 'var(--safe)'}`,
        opacity: task.status === 'completed' ? 0.6 : 1,
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-md)'
        ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.boxShadow = ''
        ;(e.currentTarget as HTMLElement).style.transform = ''
      }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          {/* Checkbox */}
          <button
            onClick={markComplete}
            style={{
              width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--border)',
              background: task.status === 'completed' ? 'var(--g-green)' : 'transparent',
              cursor: 'pointer', flexShrink: 0, marginTop: 2,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff'
            }}
          >
            {task.status === 'completed' ? '✓' : ''}
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
              <span style={{ fontSize: 16 }}>{categoryIcons[task.category] || '📌'}</span>
              <span style={{
                fontWeight: 600, fontSize: 14,
                textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                color: task.status === 'completed' ? 'var(--text-ter)' : 'var(--text-pri)'
              }}>{task.name}</span>
              <span className={`risk-badge ${riskClass}`}>{task.riskLabel}</span>
              {task.status === 'rescue' && (
                <span style={{ fontSize: 12, color: 'var(--g-red)', fontWeight: 600 }}>🚨 RESCUE</span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--text-sec)' }}>
              <span style={{ color: isOverdue ? 'var(--g-red)' : 'inherit', fontWeight: isOverdue ? 600 : 400 }}>
                ⏰ {timeLabel}
              </span>
              <span>{effortLabels[task.effort]}</span>
              <span className="category-badge">{task.category}</span>
            </div>
          </div>

          {/* Risk score pill */}
          <div style={{
            flexShrink: 0, textAlign: 'center',
            background: task.riskLabel === 'Critical' ? 'var(--crit-bg)' :
                        task.riskLabel === 'At Risk' ? 'var(--atrisk-bg)' :
                        task.riskLabel === 'Watch' ? 'var(--watch-bg)' : 'var(--safe-bg)',
            borderRadius: 8, padding: '4px 10px'
          }}>
            <div style={{
              fontSize: 18, fontWeight: 700,
              color: task.riskLabel === 'Critical' ? 'var(--critical)' :
                     task.riskLabel === 'At Risk' ? 'var(--atrisk)' :
                     task.riskLabel === 'Watch' ? '#b06000' : 'var(--safe)'
            }}>{task.riskScore}</div>
            <div style={{ fontSize: 10, color: 'var(--text-ter)' }}>RISK</div>
          </div>
        </div>
      </div>
    </Link>
  )
}
