'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAlerts } from '@/hooks/useAlerts'
import AddTaskModal from '@/components/tasks/AddTaskModal'
import AlertsPanel from '@/components/AlertsPanel'

export default function TopBar() {
  const [showAddTask, setShowAddTask] = useState(false)
  const [showAlerts, setShowAlerts] = useState(false)
  const [search, setSearch] = useState('')
  const { unreadCount } = useAlerts()
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) router.push(`/dashboard/tasks?q=${encodeURIComponent(search.trim())}`)
  }

  return (
    <>
      <header style={{
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        height: 64, padding: '0 28px', display: 'flex', alignItems: 'center', gap: 16,
        flexShrink: 0, position: 'relative', zIndex: 10
      }}>
        {/* Search bar */}
        <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: 600 }}>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'var(--text-ter)', fontSize: 16, pointerEvents: 'none'
            }}>🔍</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tasks, deadlines, plans..."
              style={{
                paddingLeft: 40, background: 'var(--bg)',
                borderRadius: 24, border: '1px solid transparent',
                transition: 'all var(--transition)'
              }}
            />
          </div>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Add Task */}
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddTask(true)}
            style={{ borderRadius: 20 }}
          >
            <span style={{ fontSize: 16, lineHeight: 1 }}>+</span>
            Add Task
          </button>

          {/* Notifications */}
          <button
            className="btn btn-ghost"
            style={{ position: 'relative', padding: '8px 10px', borderRadius: 10 }}
            onClick={() => setShowAlerts(!showAlerts)}
          >
            <span style={{ fontSize: 20 }}>🔔</span>
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: 4, right: 4, background: 'var(--g-red)',
                color: '#fff', borderRadius: 10, fontSize: 10, fontWeight: 700,
                padding: '1px 5px', minWidth: 16, textAlign: 'center'
              }}>{unreadCount}</span>
            )}
          </button>
        </div>
      </header>

      {showAddTask && <AddTaskModal onClose={() => setShowAddTask(false)} />}
      {showAlerts && <AlertsPanel onClose={() => setShowAlerts(false)} />}
    </>
  )
}
