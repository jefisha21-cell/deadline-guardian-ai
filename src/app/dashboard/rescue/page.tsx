'use client'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useTasks } from '@/hooks/useTasks'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import type { Task } from '@/lib/types'

export default function RescuePage() {
  const { user } = useAuth()
  const { tasks, criticalTasks, loading } = useTasks()
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [rescuePlan, setRescuePlan] = useState<any>(null)
  const [generating, setGenerating] = useState(false)

  const atRiskTasks = tasks.filter(t => (t.riskLabel === 'At Risk' || t.riskLabel === 'Critical') && t.status !== 'completed')

  const activateRescue = async (task: Task) => {
    if (!user) return
    setSelectedTask(task)
    setRescuePlan(null)
    setGenerating(true)
    try {
      const res = await fetch('/api/tasks/rescue', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, userId: user.uid })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setRescuePlan(data)
    } catch (e: any) {
      toast.error('Rescue plan failed: ' + e.message)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div style={{ maxWidth: 960 }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #fce8e6, #fff)',
        border: '1px solid #f5c6c2', borderRadius: 'var(--radius)',
        padding: '24px 28px', marginBottom: 24
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: 32 }}>🚨</span>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--g-red)' }}>Rescue Mode</h1>
            <p style={{ color: '#b52a20', fontSize: 14 }}>Emergency execution planning for tasks in danger</p>
          </div>
        </div>
        {criticalTasks.length > 0 && (
          <div style={{ marginTop: 10, padding: '10px 14px', background: 'var(--g-red)', borderRadius: 8, color: '#fff', fontSize: 14, fontWeight: 500 }}>
            ⚠️ {criticalTasks.length} critical task{criticalTasks.length > 1 ? 's' : ''} need immediate attention
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selectedTask ? '360px 1fr' : '1fr', gap: 20 }}>
        {/* Task list */}
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: 'var(--text-sec)' }}>
            AT RISK TASKS ({atRiskTasks.length})
          </h2>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 90, marginBottom: 10, borderRadius: 12 }} />
            ))
          ) : atRiskTasks.length === 0 ? (
            <div className="card" style={{ padding: '32px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>✅</div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>No tasks in danger</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)' }}>All your tasks are on track!</div>
            </div>
          ) : (
            atRiskTasks.map(task => {
              const isSelected = selectedTask?.id === task.id
              const deadline = new Date(task.deadline)
              const isPast = deadline < new Date()
              return (
                <div key={task.id} onClick={() => activateRescue(task)} style={{
                  cursor: 'pointer', marginBottom: 10,
                  border: `2px solid ${isSelected ? 'var(--g-red)' : task.riskLabel === 'Critical' ? '#f5c6c2' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)', padding: '14px 16px',
                  background: isSelected ? 'var(--crit-bg)' : 'var(--surface)',
                  transition: 'all var(--transition)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <span className={`risk-badge risk-${task.riskLabel.replace(' ', '-')}`} style={{ fontSize: 11 }}>{task.riskLabel}</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{task.name}</span>
                      </div>
                      <div style={{ fontSize: 12, color: isPast ? 'var(--g-red)' : 'var(--text-sec)', fontWeight: isPast ? 600 : 400 }}>
                        ⏰ {isPast ? `Overdue by ${formatDistanceToNow(deadline)}` : `Due ${formatDistanceToNow(deadline, { addSuffix: true })}`}
                      </div>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: task.riskLabel === 'Critical' ? 'var(--critical)' : 'var(--atrisk)' }}>
                      {task.riskScore}
                    </div>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ marginTop: 10, width: '100%', borderRadius: 8, fontSize: 12 }}
                    onClick={e => { e.stopPropagation(); activateRescue(task) }}
                    disabled={generating && selectedTask?.id === task.id}
                  >
                    {generating && selectedTask?.id === task.id ? '⟳ Building rescue plan...' : '🚨 Activate Rescue'}
                  </button>
                </div>
              )
            })
          )}
        </div>

        {/* Rescue plan */}
        {selectedTask && (
          <div>
            {generating ? (
              <div className="card" style={{ padding: '48px 24px', textAlign: 'center', border: '1px solid #f5c6c2' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🚨</div>
                <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--g-red)', marginBottom: 8 }}>Activating Rescue Mode...</div>
                <div style={{ color: 'var(--text-sec)', fontSize: 14 }}>Gemini is analyzing the situation and building an emergency plan</div>
                <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 4 }}>
                  {[0.2, 0.4, 0.6].map((d, i) => (
                    <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--g-red)', animation: `pulseSoft 1.2s ${d}s infinite` }} />
                  ))}
                </div>
              </div>
            ) : rescuePlan ? (
              <RescuePlanView task={selectedTask} plan={rescuePlan} onRegenerate={() => activateRescue(selectedTask)} />
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}

function RescuePlanView({ task, plan, onRegenerate }: { task: Task, plan: any, onRegenerate: () => void }) {
  const rd = plan.rescueData
  if (!rd) return null

  const probColor = rd.successProbability >= 70 ? 'var(--g-green)' : rd.successProbability >= 40 ? 'var(--g-orange)' : 'var(--g-red)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header */}
      <div className="card" style={{ padding: '20px 22px', border: '2px solid var(--g-red)', background: 'linear-gradient(135deg,#fff5f5,#fff)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--g-red)', marginBottom: 4 }}>🚨 Rescue Plan for: {task.name}</div>
            <p style={{ fontSize: 13, color: 'var(--text-sec)' }}>{rd.assessment}</p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onRegenerate} style={{ color: 'var(--g-red)' }}>↻ Redo</button>
        </div>
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-ter)', marginBottom: 4 }}>SUCCESS PROBABILITY</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: probColor }}>{rd.successProbability}%</div>
          </div>
          <div style={{ flex: 1, height: 10, background: 'var(--bg2)', borderRadius: 5, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${rd.successProbability}%`, background: probColor, borderRadius: 5 }} />
          </div>
        </div>
        {rd.motivationBoost && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--g-blue-lt)', borderRadius: 8, fontSize: 13, fontWeight: 600, color: 'var(--g-blue)' }}>
            💪 {rd.motivationBoost}
          </div>
        )}
      </div>

      {/* Critical path */}
      {rd.criticalPath?.length > 0 && (
        <div className="card" style={{ padding: '18px 22px' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>🎯 Critical Path (Must Do)</div>
          {rd.criticalPath.map((step: string, i: number) => (
            <div key={i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: i < rd.criticalPath.length - 1 ? '1px solid var(--bg2)' : 'none' }}>
              <span style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--g-red)', color: '#fff', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
              <span style={{ fontSize: 13 }}>{step}</span>
            </div>
          ))}
        </div>
      )}

      {/* Shortcuts */}
      {rd.shortcuts?.length > 0 && (
        <div className="card" style={{ padding: '18px 22px' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>⚡ Smart Shortcuts</div>
          {rd.shortcuts.map((s: string, i: number) => (
            <div key={i} style={{ padding: '6px 0', fontSize: 13, color: 'var(--g-orange)', borderBottom: i < rd.shortcuts.length - 1 ? '1px solid var(--bg2)' : 'none' }}>
              ⚡ {s}
            </div>
          ))}
        </div>
      )}

      {/* Drop items */}
      {rd.dropableItems?.length > 0 && (
        <div className="card" style={{ padding: '18px 22px' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10, color: 'var(--text-sec)' }}>🗑 Can Drop (Nice-to-have)</div>
          {rd.dropableItems.map((item: string, i: number) => (
            <div key={i} style={{ padding: '6px 0', fontSize: 13, color: 'var(--text-ter)', textDecoration: 'line-through', borderBottom: i < rd.dropableItems.length - 1 ? '1px solid var(--bg2)' : 'none' }}>
              {item}
            </div>
          ))}
        </div>
      )}

      {/* Hourly plan */}
      {rd.hourlyPlan?.length > 0 && (
        <div className="card" style={{ padding: '18px 22px' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>🕐 Hourly Execution Plan</div>
          {rd.hourlyPlan.map((h: { hour: string; action: string }, i: number) => (
            <div key={i} style={{ display: 'flex', gap: 14, padding: '8px 0', borderBottom: i < rd.hourlyPlan.length - 1 ? '1px solid var(--bg2)' : 'none' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--g-red)', minWidth: 68, flexShrink: 0 }}>{h.hour}</span>
              <span style={{ fontSize: 13 }}>{h.action}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
