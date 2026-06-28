'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { getUserActivity, getUserTasks } from '@/lib/firestore'
import { format } from 'date-fns'
import type { ActivityLog, Task } from '@/lib/types'

const actionConfig: Record<string, { icon: string; color: string; label: string }> = {
  task_created:   { icon: '➕', color: 'var(--g-blue)',   label: 'Task created' },
  task_completed: { icon: '✅', color: 'var(--g-green)',  label: 'Task completed' },
  task_deleted:   { icon: '🗑',  color: 'var(--g-red)',    label: 'Task deleted' },
  rescue_activated:{ icon: '🚨', color: 'var(--g-red)',   label: 'Rescue activated' },
  plan_generated: { icon: '✨', color: 'var(--g-blue)',   label: 'Plan generated' },
  subtask_completed:{ icon: '☑', color: 'var(--g-green)', label: 'Subtask done' },
}

export default function HistoryPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [completedTasks, setCompletedTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'activity' | 'completed'>('activity')

  useEffect(() => {
    if (!user) return
    Promise.all([getUserActivity(user.uid, 50), getUserTasks(user.uid)]).then(([activity, tasks]) => {
      setLogs(activity)
      setCompletedTasks(tasks.filter(t => t.status === 'completed'))
      setLoading(false)
    })
  }, [user])

  // Group logs by date
  const groupedLogs = logs.reduce((acc, log) => {
    const date = format(new Date(log.createdAt), 'MMMM d, yyyy')
    if (!acc[date]) acc[date] = []
    acc[date].push(log)
    return acc
  }, {} as Record<string, ActivityLog[]>)

  const completionRate = completedTasks.length > 0 || logs.filter(l => l.action === 'task_created').length > 0
    ? Math.round((completedTasks.length / Math.max(completedTasks.length + logs.filter(l => l.action === 'task_created').length - completedTasks.length, 1)) * 100)
    : 0

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>History</h1>
        <p style={{ color: 'var(--text-sec)', fontSize: 14, marginTop: 4 }}>Your productivity timeline and completed tasks</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Tasks Completed', value: completedTasks.length, icon: '✅', color: 'var(--g-green)', bg: 'var(--g-grn-lt)' },
          { label: 'Activity Events', value: logs.length, icon: '📋', color: 'var(--g-blue)', bg: 'var(--g-blue-lt)' },
          { label: 'Completion Rate', value: `${completionRate}%`, icon: '📈', color: '#7c4dff', bg: '#ede7f6' },
        ].map(s => (
          <div key={s.label} className="card" style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {[
          { key: 'activity', label: `📋 Activity Log (${logs.length})` },
          { key: 'completed', label: `✅ Completed Tasks (${completedTasks.length})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`btn btn-sm ${activeTab === tab.key ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: 20, fontSize: 13 }}
          >{tab.label}</button>
        ))}
      </div>

      {loading ? (
        Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 60, marginBottom: 10, borderRadius: 10 }} />
        ))
      ) : activeTab === 'activity' ? (
        <div>
          {Object.keys(groupedLogs).length === 0 ? (
            <EmptyState icon="📋" title="No activity yet" desc="Your actions will appear here as you use the app." />
          ) : (
            Object.entries(groupedLogs).map(([date, dayLogs]) => (
              <div key={date} style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 10, padding: '0 4px' }}>{date.toUpperCase()}</div>
                <div className="card" style={{ padding: '0' }}>
                  {dayLogs.map((log, i) => {
                    const cfg = actionConfig[log.action] || { icon: '📌', color: 'var(--text-sec)', label: log.action }
                    return (
                      <div key={log.id} style={{
                        display: 'flex', gap: 12, padding: '12px 18px',
                        borderBottom: i < dayLogs.length - 1 ? '1px solid var(--bg2)' : 'none',
                        alignItems: 'flex-start'
                      }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: `${cfg.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16 }}>
                          {cfg.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{log.detail}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-ter)', marginTop: 2 }}>
                            {format(new Date(log.createdAt), 'h:mm a')}
                          </div>
                        </div>
                        <span style={{ fontSize: 11, color: cfg.color, fontWeight: 600, padding: '2px 8px', borderRadius: 10, background: `${cfg.color}12`, flexShrink: 0, alignSelf: 'center' }}>
                          {cfg.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div>
          {completedTasks.length === 0 ? (
            <EmptyState icon="🏆" title="No completed tasks yet" desc="Complete tasks to see them here and track your progress." />
          ) : (
            completedTasks.map(task => (
              <div key={task.id} className="card" style={{ padding: '14px 18px', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 18 }}>✅</span>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{task.name}</span>
                      <span className="category-badge">{task.category}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
                      Deadline was {format(new Date(task.deadline), 'MMM d, yyyy')}
                      {task.completedAt && ` · Completed ${format(new Date(task.completedAt), 'MMM d, yyyy')}`}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`risk-badge risk-${task.riskLabel.replace(' ', '-')}`} style={{ fontSize: 11 }}>{task.riskLabel}</span>
                    <div style={{ fontSize: 12, color: 'var(--text-ter)', marginTop: 4 }}>Risk: {task.riskScore}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

function EmptyState({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>{title}</div>
      <div style={{ color: 'var(--text-sec)', fontSize: 14 }}>{desc}</div>
    </div>
  )
}
