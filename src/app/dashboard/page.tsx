'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useTasks } from '@/hooks/useTasks'
import StatsRow from '@/components/dashboard/StatsRow'
import AISummaryCard from '@/components/dashboard/AISummaryCard'
import TaskCard from '@/components/tasks/TaskCard'
import RiskMeter from '@/components/dashboard/RiskMeter'
import OverwhelmDetector from '@/components/dashboard/OverwhelmDetector'

export default function DashboardPage() {
  const { user } = useAuth()
  const { tasks, pendingTasks, criticalTasks, overdueTasks, completedTasks, loading } = useTasks()

  const firstName = user?.displayName?.split(' ')[0] || 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const topTasks = pendingTasks
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 5)

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Greeting */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-pri)', marginBottom: 4 }}>
          {greeting}, {firstName} 👋
        </h1>
        <p style={{ color: 'var(--text-sec)', fontSize: 15 }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          {' · '}
          {pendingTasks.length} pending · {criticalTasks.length} critical · {completedTasks.length} done
        </p>
      </div>

      {/* Stats row */}
      <StatsRow
        total={tasks.length}
        completed={completedTasks.length}
        critical={criticalTasks.length}
        overdue={overdueTasks.length}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, marginTop: 24 }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <AISummaryCard tasks={pendingTasks} completedCount={completedTasks.length} />

          {/* Critical alert banner */}
          {criticalTasks.length > 0 && (
            <div style={{
              background: 'var(--crit-bg)', border: '1px solid #f5c6c2', borderRadius: 'var(--radius)',
              padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12
            }}>
              <span style={{ fontSize: 22 }}>🚨</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: 'var(--g-red)', marginBottom: 2 }}>
                  {criticalTasks.length} task{criticalTasks.length > 1 ? 's' : ''} need immediate attention
                </div>
                <div style={{ fontSize: 13, color: '#b52a20' }}>
                  {criticalTasks.slice(0, 2).map(t => t.name).join(', ')}
                  {criticalTasks.length > 2 ? ` and ${criticalTasks.length - 2} more` : ''}
                </div>
              </div>
              <a href="/dashboard/rescue" className="btn btn-danger btn-sm">Rescue Mode →</a>
            </div>
          )}

          {/* Top tasks */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>Priority Tasks</h2>
              <a href="/dashboard/tasks" style={{ fontSize: 13, color: 'var(--g-blue)' }}>View all →</a>
            </div>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 90, marginBottom: 10, borderRadius: 12 }} />
              ))
            ) : topTasks.length === 0 ? (
              <EmptyTasksState />
            ) : (
              topTasks.map(task => <TaskCard key={task.id} task={task} />)
            )}
          </div>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <RiskMeter tasks={pendingTasks} />
          <OverwhelmDetector tasks={pendingTasks} />

          {/* Quick actions */}
          <div className="card" style={{ padding: '18px 20px' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: 'var(--text-sec)' }}>
              QUICK ACTIONS
            </h3>
            {[
              { icon: '⚡', label: 'Add a task', href: '#add', primary: true },
              { icon: '🚨', label: 'Rescue Mode', href: '/dashboard/rescue' },
              { icon: '📅', label: 'Sync Calendar', href: '/dashboard/settings' },
              { icon: '📋', label: 'View History', href: '/dashboard/history' },
            ].map(a => (
              <a key={a.label} href={a.href} style={{ textDecoration: 'none' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 10px', borderRadius: 8, marginBottom: 2,
                  color: a.primary ? 'var(--g-blue)' : 'var(--text-pri)',
                  cursor: 'pointer', transition: 'background var(--transition)'
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--bg2)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                >
                  <span style={{ fontSize: 16 }}>{a.icon}</span>
                  <span style={{ fontSize: 14 }}>{a.label}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function EmptyTasksState() {
  return (
    <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🎯</div>
      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>No tasks yet</div>
      <div style={{ color: 'var(--text-sec)', fontSize: 14 }}>
        Add your first task using the button above and let Gemini build your plan.
      </div>
    </div>
  )
}
