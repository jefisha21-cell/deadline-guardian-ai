'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { getTask, getTaskSubtasks, getTaskPlan, updateTask, updateSubtask, deleteTask, logActivity } from '@/lib/firestore'
import { formatDistanceToNow, isPast, format } from 'date-fns'
import toast from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'
import type { Task, Subtask, TaskPlan } from '@/lib/types'

const categoryIcons: Record<string, string> = {
  work: '💼', study: '📚', personal: '🙋', finance: '💰', health: '❤️', other: '📌'
}

export default function TaskDetailPage() {
  const { id } = useParams() as { id: string }
  const { user } = useAuth()
  const router = useRouter()
  const [task, setTask] = useState<Task | null>(null)
  const [subtasks, setSubtasks] = useState<Subtask[]>([])
  const [plan, setPlan] = useState<TaskPlan | null>(null)
  const [loading, setLoading] = useState(true)
  const [generatingRescue, setGeneratingRescue] = useState(false)
  const [generatingPlan, setGeneratingPlan] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'plan' | 'subtasks'>('overview')

  useEffect(() => {
    if (!id || !user) return
    Promise.all([getTask(id), getTaskSubtasks(id), getTaskPlan(id)]).then(([t, s, p]) => {
      setTask(t); setSubtasks(s); setPlan(p); setLoading(false)
    })
  }, [id, user])

  const toggleSubtask = async (subtask: Subtask) => {
    const updated = { ...subtask, completed: !subtask.completed, completedAt: !subtask.completed ? new Date().toISOString() : undefined }
    await updateSubtask(subtask.id, { completed: updated.completed, completedAt: updated.completedAt })
    setSubtasks(prev => prev.map(s => s.id === subtask.id ? updated : s))
  }

  const markComplete = async () => {
    if (!task) return
    await updateTask(task.id, { status: 'completed', completedAt: new Date().toISOString() })
    await logActivity({ id: uuidv4(), userId: user!.uid, taskId: task.id, action: 'task_completed', detail: `Completed: ${task.name}`, createdAt: new Date().toISOString() })
    toast.success('🎉 Task completed!')
    router.push('/dashboard')
  }

  const handleDelete = async () => {
    if (!task || !confirm('Delete this task? This cannot be undone.')) return
    await deleteTask(task.id)
    toast.success('Task deleted')
    router.push('/dashboard/tasks')
  }

  const generateRescue = async () => {
    if (!task || !user) return
    setGeneratingRescue(true)
    try {
      const res = await fetch('/api/tasks/rescue', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, userId: user.uid })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setPlan(data)
      setTask(prev => prev ? { ...prev, status: 'rescue' } : prev)
      setActiveTab('plan')
      toast.success('🚨 Rescue plan activated!')
    } catch (e: any) { toast.error(e.message) }
    finally { setGeneratingRescue(false) }
  }

  const regeneratePlan = async () => {
    if (!task || !user) return
    setGeneratingPlan(true)
    try {
      const res = await fetch('/api/tasks/plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task, userId: user.uid })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setPlan(data)
      setActiveTab('plan')
      toast.success('Plan regenerated!')
    } catch (e: any) { toast.error(e.message) }
    finally { setGeneratingPlan(false) }
  }

  if (loading) return (
    <div style={{ maxWidth: 800 }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 80, marginBottom: 14, borderRadius: 12 }} />
      ))}
    </div>
  )

  if (!task) return (
    <div className="card" style={{ padding: '48px 24px', textAlign: 'center', maxWidth: 500 }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>😕</div>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Task not found</div>
      <button className="btn btn-primary" onClick={() => router.push('/dashboard/tasks')}>Back to Tasks</button>
    </div>
  )

  const deadline = new Date(task.deadline)
  const isOverdue = isPast(deadline) && task.status !== 'completed'
  const isCritical = task.riskLabel === 'Critical'
  const riskColor = isCritical ? 'var(--critical)' : task.riskLabel === 'At Risk' ? 'var(--atrisk)' : task.riskLabel === 'Watch' ? '#b06000' : 'var(--safe)'
  const completedSubtasks = subtasks.filter(s => s.completed).length
  const subtaskProgress = subtasks.length > 0 ? Math.round((completedSubtasks / subtasks.length) * 100) : 0

  return (
    <div style={{ maxWidth: 860 }}>
      {/* Back */}
      <button className="btn btn-ghost btn-sm" onClick={() => router.back()} style={{ marginBottom: 16, borderRadius: 8 }}>
        ← Back
      </button>

      {/* Header card */}
      <div className="card" style={{
        padding: '24px 28px', marginBottom: 20,
        borderLeft: `5px solid ${riskColor}`,
        background: isCritical ? 'linear-gradient(135deg,#fff5f5,#fff)' : 'var(--surface)'
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>{categoryIcons[task.category]}</span>
              <h1 style={{ fontSize: 22, fontWeight: 700 }}>{task.name}</h1>
              <span className={`risk-badge risk-${task.riskLabel.replace(' ', '-')}`}>{task.riskLabel}</span>
              {task.status === 'rescue' && <span style={{ fontSize: 12, color: 'var(--g-red)', fontWeight: 700 }}>🚨 RESCUE</span>}
              {task.status === 'completed' && <span style={{ fontSize: 12, color: 'var(--g-green)', fontWeight: 700 }}>✅ DONE</span>}
            </div>
            {task.description && <p style={{ color: 'var(--text-sec)', fontSize: 14, marginBottom: 12 }}>{task.description}</p>}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13 }}>
              <span style={{ color: isOverdue ? 'var(--g-red)' : 'var(--text-sec)', fontWeight: isOverdue ? 600 : 400 }}>
                ⏰ {isOverdue ? `Overdue by ${formatDistanceToNow(deadline)}` : `Due ${formatDistanceToNow(deadline, { addSuffix: true })}`}
                {' '}({format(deadline, 'MMM d, yyyy')})
              </span>
              <span style={{ color: 'var(--text-sec)' }}>📦 {task.effort}</span>
              <span className="category-badge">{task.category}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {task.status !== 'completed' && (
              <>
                {isCritical && (
                  <button className="btn btn-danger btn-sm" onClick={generateRescue} disabled={generatingRescue}>
                    {generatingRescue ? '⟳ Generating...' : '🚨 Rescue Mode'}
                  </button>
                )}
                <button className="btn btn-primary btn-sm" onClick={markComplete}>✓ Mark Done</button>
              </>
            )}
            <button className="btn btn-ghost btn-sm" onClick={handleDelete} style={{ color: 'var(--g-red)' }}>🗑 Delete</button>
          </div>
        </div>

        {/* Risk bar */}
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--text-sec)' }}>Risk Score</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: riskColor }}>{task.riskScore}/100 · {task.riskLabel}</span>
          </div>
          <div style={{ height: 8, background: 'var(--bg2)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${task.riskScore}%`, background: riskColor, borderRadius: 4, transition: 'width 0.5s' }} />
          </div>
        </div>
      </div>

      {/* Subtask progress bar */}
      {subtasks.length > 0 && (
        <div className="card" style={{ padding: '14px 20px', marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Progress</span>
            <span style={{ fontSize: 13, color: 'var(--g-green)', fontWeight: 600 }}>{completedSubtasks}/{subtasks.length} subtasks · {subtaskProgress}%</span>
          </div>
          <div style={{ height: 10, background: 'var(--bg2)', borderRadius: 5, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${subtaskProgress}%`, background: 'var(--g-green)', borderRadius: 5, transition: 'width 0.5s' }} />
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {(['overview', 'plan', 'subtasks'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-outline'}`} style={{ borderRadius: 20, textTransform: 'capitalize' }}>
            {tab === 'plan' ? '🗺 AI Plan' : tab === 'subtasks' ? `✓ Subtasks (${subtasks.length})` : '📊 Overview'}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            ['Task Name', task.name],
            ['Category', task.category],
            ['Urgency', task.urgency],
            ['Effort', task.effort],
            ['Status', task.status],
            ['Created', format(new Date(task.createdAt), 'MMM d, yyyy')],
          ].map(([k, v]) => (
            <div key={k} className="card" style={{ padding: '14px 18px' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 4 }}>{(k as string).toUpperCase()}</div>
              <div style={{ fontSize: 14, fontWeight: 500, textTransform: 'capitalize' }}>{v}</div>
            </div>
          ))}
          {task.tags.length > 0 && (
            <div className="card" style={{ padding: '14px 18px', gridColumn: '1/-1' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 8 }}>TAGS</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {task.tags.map(tag => (
                  <span key={tag} className="category-badge" style={{ fontSize: 12 }}>#{tag}</span>
                ))}
              </div>
            </div>
          )}
          {task.rawInput && (
            <div className="card" style={{ padding: '14px 18px', gridColumn: '1/-1' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 4 }}>ORIGINAL INPUT</div>
              <div style={{ fontSize: 13, color: 'var(--text-sec)', fontStyle: 'italic' }}>"{task.rawInput}"</div>
            </div>
          )}
        </div>
      )}

      {/* Tab: Plan */}
      {activeTab === 'plan' && (
        <div>
          {!plan ? (
            <div className="card" style={{ padding: '40px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🗺</div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>No plan yet</div>
              <div style={{ color: 'var(--text-sec)', fontSize: 14, marginBottom: 20 }}>Generate an AI execution plan to break this task into steps.</div>
              <button className="btn btn-primary" onClick={regeneratePlan} disabled={generatingPlan}>
                {generatingPlan ? '✨ Generating...' : '✨ Generate AI Plan'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Plan header */}
              <div className="card" style={{ padding: '18px 22px', background: plan.isRescuePlan ? 'var(--crit-bg)' : 'linear-gradient(135deg,#f8f9ff,#e8f0fe)', border: plan.isRescuePlan ? '1px solid #f5c6c2' : '1px solid #c6d4f5' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: plan.isRescuePlan ? 'var(--g-red)' : 'var(--g-blue)', marginBottom: 6 }}>
                      {plan.isRescuePlan ? '🚨 Rescue Plan' : '✨ AI Execution Plan'}
                    </div>
                    <p style={{ fontSize: 14, color: 'var(--text-sec)' }}>{plan.summary}</p>
                    {plan.estimatedHours > 0 && (
                      <div style={{ fontSize: 12, color: 'var(--text-ter)', marginTop: 6 }}>⏱ Estimated: {Math.round(plan.estimatedHours)}h</div>
                    )}
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={regeneratePlan} disabled={generatingPlan}>
                    {generatingPlan ? '⟳' : '↻ Refresh'}
                  </button>
                </div>
              </div>

              {/* Quick start checklist */}
              {plan.quickStartChecklist?.length > 0 && (
                <div className="card" style={{ padding: '18px 22px' }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>⚡ Quick Start Checklist</div>
                  {plan.quickStartChecklist.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, padding: '7px 0', borderBottom: i < plan.quickStartChecklist.length - 1 ? '1px solid var(--bg2)' : 'none' }}>
                      <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--g-blue)', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
                      <span style={{ fontSize: 13 }}>{item}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Timeline */}
              {plan.timeline?.length > 0 && (
                <div className="card" style={{ padding: '18px 22px' }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>📅 Timeline</div>
                  {plan.timeline.map((block, i) => (
                    <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
                      <div style={{ width: 3, background: 'var(--g-blue)', borderRadius: 2, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4, color: 'var(--g-blue)' }}>{block.label}</div>
                        {block.tasks.map((t, j) => (
                          <div key={j} style={{ fontSize: 13, color: 'var(--text-sec)', padding: '3px 0' }}>• {t}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Focus blocks */}
              {plan.focusBlocks?.length > 0 && (
                <div className="card" style={{ padding: '18px 22px' }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 12 }}>🎯 Focus Blocks</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                    {plan.focusBlocks.map((block, i) => (
                      <div key={i} style={{
                        background: block.type === 'deep' ? 'var(--g-blue-lt)' : block.type === 'review' ? 'var(--g-grn-lt)' : 'var(--bg)',
                        borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border)'
                      }}>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{block.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>⏱ {block.duration}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-ter)' }}>🕐 Start: {block.startSuggestion}</div>
                        <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: 'var(--surface)', color: 'var(--text-sec)', marginTop: 6, display: 'inline-block', textTransform: 'capitalize' }}>{block.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rescue-specific data */}
              {plan.isRescuePlan && plan.rescueData && (
                <div className="card" style={{ padding: '18px 22px', border: '1px solid #f5c6c2', background: '#fff9f9' }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--g-red)', marginBottom: 12 }}>🚨 Rescue Details</div>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 4 }}>SITUATION ASSESSMENT</div>
                    <p style={{ fontSize: 13 }}>{plan.rescueData.assessment}</p>
                  </div>
                  {plan.rescueData.shortcuts?.length > 0 && (
                    <div style={{ marginBottom: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 4 }}>SHORTCUTS</div>
                      {plan.rescueData.shortcuts.map((s, i) => <div key={i} style={{ fontSize: 13, padding: '3px 0', color: 'var(--g-orange)' }}>⚡ {s}</div>)}
                    </div>
                  )}
                  {plan.rescueData.hourlyPlan?.length > 0 && (
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-ter)', marginBottom: 8 }}>HOURLY PLAN</div>
                      {plan.rescueData.hourlyPlan.map((h, i) => (
                        <div key={i} style={{ display: 'flex', gap: 12, padding: '6px 0', borderBottom: '1px solid var(--bg2)' }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--g-red)', minWidth: 60 }}>{h.hour}</span>
                          <span style={{ fontSize: 13 }}>{h.action}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--g-blue-lt)', borderRadius: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--g-blue)' }}>💪 {plan.rescueData.motivationBoost}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab: Subtasks */}
      {activeTab === 'subtasks' && (
        <div>
          {subtasks.length === 0 ? (
            <div className="card" style={{ padding: '40px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>No subtasks yet</div>
              <div style={{ color: 'var(--text-sec)', fontSize: 14, marginBottom: 20 }}>Generate an AI plan to get a subtask breakdown.</div>
              <button className="btn btn-primary" onClick={() => { regeneratePlan(); setActiveTab('plan') }} disabled={generatingPlan}>
                {generatingPlan ? '✨ Generating...' : '✨ Generate Plan'}
              </button>
            </div>
          ) : (
            <div className="card" style={{ padding: '4px 0' }}>
              {subtasks.sort((a, b) => a.priority - b.priority).map((subtask, i) => (
                <div key={subtask.id} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 20px',
                  borderBottom: i < subtasks.length - 1 ? '1px solid var(--bg2)' : 'none',
                  opacity: subtask.completed ? 0.6 : 1
                }}>
                  <button onClick={() => toggleSubtask(subtask)} style={{
                    width: 22, height: 22, borderRadius: '50%', border: '2px solid var(--border)',
                    background: subtask.completed ? 'var(--g-green)' : 'transparent', cursor: 'pointer',
                    flexShrink: 0, marginTop: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, color: '#fff'
                  }}>{subtask.completed ? '✓' : ''}</button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, textDecoration: subtask.completed ? 'line-through' : 'none', color: subtask.completed ? 'var(--text-ter)' : 'var(--text-pri)' }}>
                      {subtask.title}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-sec)', marginTop: 2 }}>⏱ {subtask.duration}</div>
                  </div>
                  <span style={{ fontSize: 11, padding: '2px 8px', background: 'var(--bg2)', borderRadius: 10, color: 'var(--text-ter)' }}>P{subtask.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
