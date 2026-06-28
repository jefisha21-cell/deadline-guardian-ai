'use client'
import { useState, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTasks } from '@/hooks/useTasks'
import TaskCard from '@/components/tasks/TaskCard'
import type { RiskLabel, TaskCategory } from '@/lib/types'

const riskFilters: (RiskLabel | 'All')[] = ['All', 'Critical', 'At Risk', 'Watch', 'Safe']
const categories: (TaskCategory | 'All')[] = ['All', 'work', 'study', 'personal', 'finance', 'health', 'other']

export default function TasksPage() {
  const { tasks, loading } = useTasks()
  const searchParams = useSearchParams()
  const q = searchParams.get('q') || ''

  const [riskFilter, setRiskFilter] = useState<RiskLabel | 'All'>('All')
  const [catFilter, setCatFilter]  = useState<TaskCategory | 'All'>('All')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('pending')
  const [search, setSearch] = useState(q)

  const filtered = useMemo(() => {
    return tasks.filter(t => {
      if (riskFilter !== 'All' && t.riskLabel !== riskFilter) return false
      if (catFilter !== 'All' && t.category !== catFilter) return false
      if (statusFilter === 'pending' && t.status === 'completed') return false
      if (statusFilter === 'completed' && t.status !== 'completed') return false
      if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [tasks, riskFilter, catFilter, statusFilter, search])

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>My Tasks</h1>
        <span style={{ fontSize: 14, color: 'var(--text-sec)' }}>{filtered.length} task{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..."
            style={{ width: 200, padding: '7px 12px' }}
          />
          <div style={{ display: 'flex', gap: 4 }}>
            {riskFilters.map(r => (
              <button
                key={r}
                className={`btn btn-sm ${riskFilter === r ? 'btn-primary' : 'btn-ghost'}`}
                style={{ borderRadius: 16, fontSize: 12 }}
                onClick={() => setRiskFilter(r)}
              >{r}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {(['all', 'pending', 'completed'] as const).map(s => (
              <button
                key={s}
                className={`btn btn-sm ${statusFilter === s ? 'btn-outline' : 'btn-ghost'}`}
                style={{ borderRadius: 16, fontSize: 12, textTransform: 'capitalize' }}
                onClick={() => setStatusFilter(s)}
              >{s}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Category tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {categories.map(c => (
          <button
            key={c}
            className={`btn btn-sm ${catFilter === c ? 'btn-primary' : 'btn-outline'}`}
            style={{ borderRadius: 16, fontSize: 12, textTransform: 'capitalize' }}
            onClick={() => setCatFilter(c)}
          >{c}</button>
        ))}
      </div>

      {/* Task list */}
      {loading ? (
        Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 90, marginBottom: 10, borderRadius: 12 }} />
        ))
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>No tasks found</div>
          <div style={{ color: 'var(--text-sec)', fontSize: 14 }}>Try adjusting your filters or add a new task.</div>
        </div>
      ) : (
        filtered.map(task => <TaskCard key={task.id} task={task} />)
      )}
    </div>
  )
}
