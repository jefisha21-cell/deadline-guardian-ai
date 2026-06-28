'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { useTasks } from '@/hooks/useTasks'

const navItems = [
  { href: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { href: '/dashboard/tasks', icon: '✓', label: 'My Tasks' },
  { href: '/dashboard/plans', icon: '🗺', label: 'AI Plans' },
  { href: '/dashboard/rescue', icon: '🚨', label: 'Rescue Mode' },
  { href: '/dashboard/history', icon: '📋', label: 'History' },
  { href: '/dashboard/settings', icon: '⚙', label: 'Settings' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const { criticalTasks } = useTasks()

  return (
    <aside style={{
      width: 240, background: 'var(--surface)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden'
    }}>
      {/* Logo */}
      <div style={{
        padding: '18px 20px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 10
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          background: 'linear-gradient(135deg,#1a73e8,#4285f4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          <span style={{ fontSize: 16 }}>⚡</span>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.1 }}>Deadline</div>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--g-blue)', lineHeight: 1.1 }}>Guardian AI</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', overflow: 'auto' }}>
        {navItems.map(item => {
          const isActive = pathname === item.href
          const isCriticalRescue = item.href === '/dashboard/rescue' && criticalTasks.length > 0
          return (
            <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 14px', borderRadius: 10, marginBottom: 2,
                background: isActive ? 'var(--g-blue-lt)' : 'transparent',
                color: isActive ? 'var(--g-blue)' : 'var(--text-sec)',
                fontWeight: isActive ? 600 : 400,
                transition: 'background var(--transition)',
                cursor: 'pointer',
              }}
              onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'var(--bg2)' }}
              onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                <span style={{ fontSize: 18, width: 22, textAlign: 'center' }}>{item.icon}</span>
                <span style={{ fontSize: 14 }}>{item.label}</span>
                {isCriticalRescue && (
                  <span style={{
                    marginLeft: 'auto', background: 'var(--g-red)', color: '#fff',
                    borderRadius: 10, fontSize: 11, fontWeight: 700, padding: '1px 6px', minWidth: 18, textAlign: 'center'
                  }}>{criticalTasks.length}</span>
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* User footer */}
      <div style={{
        padding: '12px 16px', borderTop: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 10
      }}>
        {user?.photoURL ? (
          <img src={user.photoURL} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />
        ) : (
          <div style={{
            width: 32, height: 32, borderRadius: '50%', background: 'var(--g-blue)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 14, fontWeight: 700
          }}>{user?.displayName?.[0] || 'U'}</div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.displayName || 'User'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-ter)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {user?.email}
          </div>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={logout}
          style={{ padding: '4px 8px', fontSize: 12, borderRadius: 6 }}
          title="Sign out"
        >⎋</button>
      </div>
    </aside>
  )
}
