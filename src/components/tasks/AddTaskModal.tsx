'use client'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { createTask, createSubtasks, savePlan, logActivity } from '@/lib/firestore'
import { calculateRiskScore, getRiskLabel } from '@/lib/gemini'
import toast from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'
import type { Task } from '@/lib/types'

interface Props { onClose: () => void }

const examples = [
  'Submit final thesis by next Friday',
  'Pay quarterly taxes before end of month',
  'Prepare investor pitch deck for Tuesday meeting',
  'Complete AWS certification exam tomorrow',
]

export default function AddTaskModal({ onClose }: Props) {
  const { user } = useAuth()
  const [input, setInput] = useState('')
  const [step, setStep] = useState<'input' | 'parsing' | 'preview' | 'planning' | 'done'>('input')
  const [parsed, setParsed] = useState<any>(null)
  const [plan, setPlan] = useState<any>(null)
  const [generatePlan, setGeneratePlan] = useState(true)

  const handleParse = async () => {
    if (!input.trim() || !user) return
    setStep('parsing')
    try {
      const res = await fetch('/api/tasks/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setParsed(data)
      setStep('preview')
    } catch (e: any) {
      toast.error('Could not parse task: ' + e.message)
      setStep('input')
    }
  }

  const handleSave = async () => {
    if (!parsed || !user) return
    setStep('planning')

    try {
      const taskId = uuidv4()
      const task: Task = {
        id: taskId,
        userId: user.uid,
        name: parsed.name,
        description: parsed.description,
        deadline: parsed.deadline,
        category: parsed.category,
        urgency: parsed.urgency,
        effort: parsed.effort,
        status: parsed.riskScore >= 80 ? 'rescue' : 'pending',
        riskScore: parsed.riskScore,
        riskLabel: parsed.riskLabel,
        tags: parsed.tags || [],
        rawInput: input,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      await createTask(task)

      if (generatePlan) {
        const res = await fetch('/api/tasks/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ task: { ...parsed, id: taskId }, userId: user.uid }),
        })
        const planData = await res.json()
        if (!planData.error) {
          setPlan(planData)
          // Save subtasks
          if (planData.subtasks?.length) {
            const subtasks = planData.subtasks.map((s: any) => ({
              id: uuidv4(),
              taskId,
              userId: user.uid,
              title: s.title,
              duration: s.duration,
              priority: s.priority,
              dependencies: s.dependencies || [],
              completed: false,
              createdAt: new Date().toISOString(),
            }))
            await createSubtasks(subtasks)
          }
        }
      }

      await logActivity({
        id: uuidv4(),
        userId: user.uid,
        taskId,
        action: 'task_created',
        detail: `Created task: ${task.name}`,
        createdAt: new Date().toISOString(),
      })

      setStep('done')
      toast.success('Task added! ' + (parsed.riskLabel === 'Critical' ? '⚠️ Check Rescue Mode' : '✅'))
    } catch (e: any) {
      toast.error('Failed to save: ' + e.message)
      setStep('preview')
    }
  }

  const riskColor = parsed?.riskLabel === 'Critical' ? 'var(--critical)' :
                    parsed?.riskLabel === 'At Risk' ? 'var(--atrisk)' :
                    parsed?.riskLabel === 'Watch' ? '#b06000' : 'var(--safe)'

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(32,33,36,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24
    }}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 560, padding: '28px 32px', position: 'relative' }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16,
          background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-ter)',
          width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6
        }}>✕</button>

        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Add a Task</h2>
        <p style={{ color: 'var(--text-sec)', fontSize: 14, marginBottom: 24 }}>
          Type naturally — Gemini will understand it.
        </p>

        {/* Step: Input */}
        {(step === 'input' || step === 'parsing') && (
          <div>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="e.g. Submit final project report by this Friday evening"
              rows={3}
              style={{ resize: 'none', marginBottom: 12 }}
              onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) handleParse() }}
              autoFocus
            />
            {/* Examples */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-ter)', marginBottom: 6 }}>Try:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {examples.map(ex => (
                  <button
                    key={ex}
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: 12, borderRadius: 12, border: '1px solid var(--border)', padding: '3px 10px' }}
                    onClick={() => setInput(ex)}
                  >{ex}</button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={handleParse}
                disabled={!input.trim() || step === 'parsing'}
              >
                {step === 'parsing' ? '✨ Analyzing...' : '✨ Analyze with Gemini'}
              </button>
            </div>
          </div>
        )}

        {/* Step: Preview */}
        {step === 'preview' && parsed && (
          <div>
            <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '16px 18px', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>{parsed.name}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  ['Deadline', new Date(parsed.deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })],
                  ['Category', parsed.category],
                  ['Urgency', parsed.urgency],
                  ['Effort', parsed.effort],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 11, color: 'var(--text-ter)', fontWeight: 600, marginBottom: 2 }}>{k.toUpperCase()}</div>
                    <div style={{ fontSize: 13, fontWeight: 500, textTransform: 'capitalize' }}>{v}</div>
                  </div>
                ))}
              </div>
              {parsed.description && (
                <div style={{ marginTop: 12, fontSize: 13, color: 'var(--text-sec)' }}>{parsed.description}</div>
              )}
            </div>

            {/* Risk score */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
              background: parsed.riskLabel === 'Critical' ? 'var(--crit-bg)' : 'var(--bg)',
              borderRadius: 10, marginBottom: 16, border: `1px solid ${riskColor}30`
            }}>
              <div style={{
                width: 52, height: 52, borderRadius: 10, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                background: parsed.riskLabel === 'Critical' ? 'var(--critical)' : 'var(--g-blue)'
              }}>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>{parsed.riskScore}</span>
                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 10 }}>RISK</span>
              </div>
              <div>
                <div style={{ fontWeight: 700, color: riskColor, fontSize: 16 }}>{parsed.riskLabel}</div>
                <div style={{ fontSize: 12, color: 'var(--text-sec)' }}>
                  {parsed.riskLabel === 'Critical' && '⚠️ This task needs immediate attention'}
                  {parsed.riskLabel === 'At Risk' && '⚡ Start this soon to avoid issues'}
                  {parsed.riskLabel === 'Watch' && '👀 Keep an eye on this'}
                  {parsed.riskLabel === 'Safe' && '✅ You have enough time'}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                <input
                  type="checkbox"
                  checked={generatePlan}
                  onChange={e => setGeneratePlan(e.target.checked)}
                  style={{ width: 16, height: 16 }}
                />
                Generate AI execution plan automatically
              </label>
            </div>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline btn-sm" onClick={() => setStep('input')}>← Back</button>
              <button className="btn btn-primary" onClick={handleSave}>
                Save Task {generatePlan ? '+ Generate Plan' : ''}
              </button>
            </div>
          </div>
        )}

        {/* Step: Planning */}
        {step === 'planning' && (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>✨</div>
            <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Building your execution plan...</div>
            <div style={{ color: 'var(--text-sec)', fontSize: 14 }}>Gemini is breaking it into subtasks and focus blocks</div>
          </div>
        )}

        {/* Step: Done */}
        {step === 'done' && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>
              {parsed?.riskLabel === 'Critical' ? '🚨' : '🎯'}
            </div>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Task created!</div>
            {plan && (
              <div style={{ color: 'var(--text-sec)', fontSize: 14, marginBottom: 20 }}>
                Plan ready with {plan.subtasks?.length || 0} subtasks and {plan.focusBlocks?.length || 0} focus blocks.
              </div>
            )}
            {parsed?.riskLabel === 'Critical' && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ color: 'var(--g-red)', fontWeight: 600, marginBottom: 12 }}>This task is CRITICAL</div>
                <a href="/dashboard/rescue" className="btn btn-danger" onClick={onClose}>
                  🚨 Go to Rescue Mode
                </a>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button className="btn btn-outline btn-sm" onClick={() => { setStep('input'); setInput(''); setParsed(null); setPlan(null) }}>
                Add Another
              </button>
              <button className="btn btn-primary" onClick={onClose}>Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
