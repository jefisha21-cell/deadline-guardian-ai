'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useTasks } from '@/hooks/useTasks'
import { getTaskPlan } from '@/lib/firestore'
import type { Task, TaskPlan } from '@/lib/types'

interface TaskWithPlan { task: Task; plan: TaskPlan | null; loading: boolean }

export default function PlansPage() {
  const { user } = useAuth()
  const { tasks, loading: tasksLoading } = useTasks()
  const [taskPlans, setTaskPlans] = useState<TaskWithPlan[]>([])
  const [filter, setFilter] = useState<'all' | 'with_plan' | 'no_plan' | 'rescue'>('all')

  useEffect(() => {
    const pending = tasks.filter(t => t.status !== 'completed')
    setTaskPlans(pending.map(task => ({ task, plan: null, loading: true })))

    pending.forEach(async (task) => {
      const plan = await getTaskPlan(task.id)
      setTaskPlans(prev => prev.map(tp => tp.task.id === task.id ? { ...tp, plan, loading: false } : tp))
    })
  }, [tasks])

  const filtered = taskPlans.filter(tp => {
    if (filter === 'with_plan') return tp.plan !== null
    if (filter === 'no_plan') return tp.plan === null && !tp.loading
    if (filter === 'rescue') return tp.plan?.isRescuePlan
    return true
  })

  const withPlan = taskPlans.filter(tp => tp.plan).length
  const rescuePlans = taskPlans.filter(tp => tp.plan?.isRescuePlan).length

  return (
    <div style={{ maxWidth: 960 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>AI Plans</h1>
          <p style={{ color: 'var(--text-sec)', fontSize: 14, marginTop: 4 }}>
            Gemini-generated execution plans for your tasks
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, fontSize: 13 }}>
          <span style={{ padding: '5px 12px', borderRadius: 16, background: 'var(--g-blue-lt)', color: 'var(--g-blue)', fontWeight: 600 }}>
            {withPlan} plans ready
          </span>
          {rescuePlans > 0 && (
            <span style={{ padding: '5px 12px', borderRadius: 16, background: 'var(--crit-bg)', color: 'var(--g-red)', fontWeight: 600 }}>
              {rescuePlans} rescue plans
            </span>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        {[
          { key: 'all', label: 'All Tasks' },
          { key: 'with_plan', label: '✓ Has Plan' },
          { key: 'no_plan', label: '○ No Plan' },
          { key: 'rescue', label: '🚨 Rescue' },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as any)}
            className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: 20, fontSize: 12 }}
          >{f.label}</button>
        ))}
      </div>

      {tasksLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 180, borderRadius: 12 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🗺</div>
          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>No plans here</div>
          <div style={{ color: 'var(--text-sec)', fontSize: 14 }}>
            {filter === 'no_plan'
              ? 'All tasks have plans — great work!'
              : 'Add a task and let Gemini generate an execution plan.'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {filtered.map(({ task, plan, loading }) => (
            <PlanCard key={task.id} task={task} plan={plan} loading={loading} />
          ))}
        </div>
      )}
    </div>
  )
}

function PlanCard({ task, plan, loading }: TaskWithPlan) {
  const riskColor = task.riskLabel === 'Critical' ? 'var(--critical)' : task.riskLabel === 'At Risk' ? 'var(--atrisk)' : task.riskLabel === 'Watch' ? '#b06000' : 'var(--safe)'

  return (
    <Link href={`/dashboard/tasks/${task.id}?tab=plan`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{
        padding: '18px 20px', cursor: 'pointer', height: '100%',
        borderTop: `3px solid ${riskColor}`,
        transition: 'box-shadow var(--transition), transform var(--transition)'
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-md)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = ''; (e.currentTarget as HTMLElement).style.transform = '' }}
      >
        {/* Task header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <span className={`risk-badge risk-${task.riskLabel.replace(' ', '-')}`} style={{ fontSize: 11 }}>{task.riskLabel}</span>
          {plan?.isRescuePlan && <span style={{ fontSize: 11, color: 'var(--g-red)', fontWeight: 700 }}>🚨 RESCUE</span>}
        </div>
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{task.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-sec)', marginBottom: 12 }}>
          Due {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </div>

        {loading ? (
          <div>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 10, marginBottom: 6, borderRadius: 4 }} />
            ))}
          </div>
        ) : plan ? (
          <div>
            <p style={{ fontSize: 12, color: 'var(--text-sec)', marginBottom: 10, lineHeight: 1.4 }}>
              {plan.summary?.slice(0, 100)}{plan.summary?.length > 100 ? '...' : ''}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {plan.estimatedHours > 0 && (
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 10, background: 'var(--g-blue-lt)', color: 'var(--g-blue)' }}>
                  ⏱ ~{Math.round(plan.estimatedHours)}h
                </span>
              )}
              {(plan as any).subtasks?.length > 0 && (
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 10, background: 'var(--g-grn-lt)', color: 'var(--g-green)' }}>
                  ✓ {(plan as any).subtasks.length} subtasks
                </span>
              )}
              {plan.focusBlocks?.length > 0 && (
                <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 10, background: 'var(--bg2)', color: 'var(--text-sec)' }}>
                  🎯 {plan.focusBlocks.length} focus blocks
                </span>
              )}
            </div>
          </div>
        ) : (
          <div style={{ padding: '12px 0', textAlign: 'center' }}>
            <div style={{ fontSize: 20, marginBottom: 4 }}>○</div>
            <div style={{ fontSize: 12, color: 'var(--text-ter)' }}>No plan — click to generate</div>
          </div>
        )}
      </div>
    </Link>
  )
}
