import { GoogleGenerativeAI } from '@google/generative-ai'

const API_KEY = process.env.GEMINI_API_KEY || ''
const genAI = new GoogleGenerativeAI(API_KEY)

// Use gemini-2.0-flash-lite as primary (higher free quota), flash as fallback
export const geminiPro = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' })
export const geminiFlash = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' })

export interface ParsedTask {
  name: string
  deadline: string
  category: string
  urgency: 'low' | 'medium' | 'high' | 'critical'
  effort: 'quick' | 'moderate' | 'heavy' | 'massive'
  description: string
  tags: string[]
}

export interface TaskPlan {
  summary: string
  subtasks: Subtask[]
  timeline: TimelineBlock[]
  quickStartChecklist: string[]
  estimatedHours: number
  focusBlocks: FocusBlock[]
}

export interface Subtask {
  id: string
  title: string
  duration: string
  priority: number
  dependencies: string[]
}

export interface TimelineBlock {
  day: number
  label: string
  tasks: string[]
}

export interface FocusBlock {
  title: string
  duration: string
  startSuggestion: string
  type: 'deep' | 'shallow' | 'review'
}

export interface RescuePlan {
  assessment: string
  criticalPath: string[]
  shortcuts: string[]
  dropableItems: string[]
  hourlyPlan: { hour: string; action: string }[]
  successProbability: number
  motivationBoost: string
}

export interface DailySummary {
  greeting: string
  topPriority: string
  riskAlert: string | null
  completionRate: number
  nudge: string
  overwhelmLevel: 'calm' | 'busy' | 'stressed' | 'overwhelmed'
  suggestedFocus: string
}

// ── Smart fallback parser (works without Gemini) ────────────────────────────
function smartFallbackParse(input: string): ParsedTask {
  const lower = input.toLowerCase()
  const today = new Date()

  // Deadline detection
  let deadline = new Date(today)
  deadline.setDate(deadline.getDate() + 7) // default 7 days

  if (/\btoday\b/.test(lower)) {
    deadline = new Date(today)
  } else if (/\btomorrow\b/.test(lower)) {
    deadline = new Date(today)
    deadline.setDate(deadline.getDate() + 1)
  } else if (/\bthis friday\b|\bby friday\b/.test(lower)) {
    const day = today.getDay()
    const daysUntilFriday = (5 - day + 7) % 7 || 7
    deadline = new Date(today)
    deadline.setDate(deadline.getDate() + daysUntilFriday)
  } else if (/\bnext (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.test(lower)) {
    const days: Record<string, number> = { monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6, sunday: 0 }
    const match = lower.match(/next (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/)
    if (match) {
      const target = days[match[1]]
      const current = today.getDay()
      const diff = ((target - current + 7) % 7) + 7
      deadline = new Date(today)
      deadline.setDate(deadline.getDate() + diff)
    }
  } else if (/\bthis (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.test(lower)) {
    const days: Record<string, number> = { monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6, sunday: 0 }
    const match = lower.match(/this (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/)
    if (match) {
      const target = days[match[1]]
      const current = today.getDay()
      const diff = (target - current + 7) % 7 || 7
      deadline = new Date(today)
      deadline.setDate(deadline.getDate() + diff)
    }
  } else if (/\bin (\d+) days?\b/.test(lower)) {
    const match = lower.match(/in (\d+) days?/)
    if (match) {
      deadline = new Date(today)
      deadline.setDate(deadline.getDate() + parseInt(match[1]))
    }
  } else if (/\bend of (the )?month\b/.test(lower)) {
    deadline = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  } else if (/\bnext week\b/.test(lower)) {
    deadline = new Date(today)
    deadline.setDate(deadline.getDate() + 7)
  } else if (/\bby (january|february|march|april|may|june|july|august|september|october|november|december)/i.test(lower)) {
    const months: Record<string, number> = { january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11 }
    const match = lower.match(/by (january|february|march|april|may|june|july|august|september|october|november|december)\s*(\d+)?/i)
    if (match) {
      const month = months[match[1].toLowerCase()]
      const day = match[2] ? parseInt(match[2]) : 15
      deadline = new Date(today.getFullYear(), month, day)
      if (deadline < today) deadline.setFullYear(today.getFullYear() + 1)
    }
  }

  // Category detection
  let category = 'other'
  if (/\b(thesis|assignment|exam|study|course|class|homework|project report|certificate|certification)\b/.test(lower)) category = 'study'
  else if (/\b(meeting|pitch|client|presentation|report|invoice|proposal|interview|deadline|sprint|pr|review)\b/.test(lower)) category = 'work'
  else if (/\b(tax|bill|payment|invoice|budget|finance|loan|insurance)\b/.test(lower)) category = 'finance'
  else if (/\b(doctor|gym|health|medicine|appointment|workout|diet)\b/.test(lower)) category = 'health'
  else if (/\b(birthday|wedding|travel|vacation|family|personal)\b/.test(lower)) category = 'personal'

  // Effort detection
  let effort: 'quick' | 'moderate' | 'heavy' | 'massive' = 'moderate'
  if (/\b(quick|simple|short|small|5 min|10 min|email|call)\b/.test(lower)) effort = 'quick'
  else if (/\b(thesis|dissertation|major project|full report|certification)\b/.test(lower)) effort = 'massive'
  else if (/\b(pitch deck|presentation|proposal|research|exam prep)\b/.test(lower)) effort = 'heavy'

  // Urgency based on days left
  const daysLeft = Math.max(0, (deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  let urgency: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  if (daysLeft <= 1) urgency = 'critical'
  else if (daysLeft <= 3) urgency = 'high'
  else if (daysLeft <= 7) urgency = 'medium'
  else urgency = 'low'

  // Task name — clean up
  let name = input
    .replace(/\b(by|before|due|until|on|submit|complete|finish|prepare|create|send|write|do|make)\b/gi, '')
    .replace(/\b(next|this|today|tomorrow|friday|monday|tuesday|wednesday|thursday|saturday|sunday)\b/gi, '')
    .replace(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi, '')
    .replace(/\s+/g, ' ').trim()
  if (name.length < 5) name = input.trim()
  // Capitalize first letter
  name = name.charAt(0).toUpperCase() + name.slice(1)

  // Tags
  const tags: string[] = []
  if (category !== 'other') tags.push(category)
  if (urgency === 'critical' || urgency === 'high') tags.push('urgent')
  if (effort === 'heavy' || effort === 'massive') tags.push('big-task')

  return {
    name,
    deadline: deadline.toISOString().split('T')[0],
    category,
    urgency,
    effort,
    description: `Task parsed from: "${input}"`,
    tags,
  }
}

// ── Gemini call with fallback ────────────────────────────────────────────────
async function callGemini(prompt: string, usePro = false): Promise<string> {
  const model = usePro ? geminiPro : geminiFlash
  const result = await model.generateContent(prompt)
  return result.response.text().trim()
}

function cleanJSON(text: string): string {
  return text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
}

// ── Parse natural language task input ────────────────────────────────────────
export async function parseTaskInput(input: string): Promise<ParsedTask> {
  const today = new Date().toISOString().split('T')[0]
  const prompt = `Today is ${today}. Parse this task and return ONLY valid JSON, no markdown, no explanation:
"${input}"

{
  "name": "clear task name (max 60 chars)",
  "deadline": "YYYY-MM-DD",
  "category": "work|study|personal|finance|health|other",
  "urgency": "low|medium|high|critical",
  "effort": "quick|moderate|heavy|massive",
  "description": "one sentence description",
  "tags": ["tag1", "tag2"]
}

Rules: critical=today/tomorrow, high=3 days, medium=1 week, low=more. quick<2h, moderate=2-8h, heavy=1-3d, massive=3d+. If no deadline, use 7 days from today.`

  try {
    const text = await callGemini(prompt)
    const parsed = JSON.parse(cleanJSON(text)) as ParsedTask
    // Validate required fields
    if (!parsed.name || !parsed.deadline) throw new Error('Invalid response')
    return parsed
  } catch {
    // Fallback to smart local parser
    console.log('Gemini unavailable, using fallback parser')
    return smartFallbackParse(input)
  }
}

// ── Calculate risk score 0–100 ────────────────────────────────────────────────
export function calculateRiskScore(task: ParsedTask): number {
  const now = new Date()
  const deadline = new Date(task.deadline)
  const daysLeft = Math.max(0, (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  const effortMap = { quick: 0.25, moderate: 1, heavy: 3, massive: 7 }
  const effortDays = effortMap[task.effort] || 1
  const ratio = effortDays / Math.max(daysLeft, 0.1)
  let score = Math.min(100, Math.round(ratio * 50))
  if (task.urgency === 'critical') score = Math.min(100, score + 30)
  else if (task.urgency === 'high') score = Math.min(100, score + 15)
  else if (task.urgency === 'low') score = Math.max(0, score - 10)
  if (daysLeft <= 0) score = 100
  else if (daysLeft <= 1) score = Math.max(score, 85)
  else if (daysLeft <= 2) score = Math.max(score, 65)
  return score
}

export function getRiskLabel(score: number): 'Safe' | 'Watch' | 'At Risk' | 'Critical' {
  if (score >= 80) return 'Critical'
  if (score >= 55) return 'At Risk'
  if (score >= 30) return 'Watch'
  return 'Safe'
}

// ── Fallback plan generator ───────────────────────────────────────────────────
function fallbackPlan(task: ParsedTask): TaskPlan {
  const effortHours: Record<string, number> = { quick: 1, moderate: 4, heavy: 16, massive: 40 }
  const hours = effortHours[task.effort] || 4
  return {
    summary: `Break "${task.name}" into focused sessions before the ${task.deadline} deadline. Start with research and planning, then move into execution.`,
    estimatedHours: hours,
    subtasks: [
      { id: '1', title: 'Define scope and requirements', duration: '30 min', priority: 1, dependencies: [] },
      { id: '2', title: 'Research and gather resources', duration: '1 hour', priority: 2, dependencies: ['1'] },
      { id: '3', title: 'Create first draft or prototype', duration: `${Math.round(hours * 0.4)} hours`, priority: 3, dependencies: ['2'] },
      { id: '4', title: 'Review and refine', duration: `${Math.round(hours * 0.3)} hours`, priority: 4, dependencies: ['3'] },
      { id: '5', title: 'Final check and submit', duration: '30 min', priority: 5, dependencies: ['4'] },
    ],
    timeline: [
      { day: 1, label: 'Day 1 — Research & Planning', tasks: ['Define scope and requirements', 'Research and gather resources'] },
      { day: 2, label: 'Day 2 — Execution', tasks: ['Create first draft or prototype'] },
      { day: 3, label: 'Day 3 — Polish & Submit', tasks: ['Review and refine', 'Final check and submit'] },
    ],
    quickStartChecklist: [
      'Open a blank document and write the task name at the top',
      'Set a 25-minute focused timer and start with step 1',
      'List 3 things you already know about this task',
      'Identify the single most important output needed',
    ],
    focusBlocks: [
      { title: 'Deep Work: Core Execution', duration: '90 min', startSuggestion: '9:00 AM', type: 'deep' },
      { title: 'Review & Refinement', duration: '45 min', startSuggestion: '2:00 PM', type: 'review' },
      { title: 'Final Polish', duration: '30 min', startSuggestion: '4:30 PM', type: 'shallow' },
    ],
  }
}

// ── Generate full task plan ───────────────────────────────────────────────────
export async function generateTaskPlan(task: ParsedTask): Promise<TaskPlan> {
  const today = new Date().toISOString().split('T')[0]
  const prompt = `Today is ${today}. Create an execution plan for:
Name: ${task.name}
Deadline: ${task.deadline}
Effort: ${task.effort}
Category: ${task.category}

Return ONLY valid JSON:
{
  "summary": "2-sentence overview",
  "estimatedHours": 4,
  "subtasks": [{"id":"1","title":"step","duration":"30 min","priority":1,"dependencies":[]}],
  "timeline": [{"day":1,"label":"Day 1 - Setup","tasks":["subtask 1"]}],
  "quickStartChecklist": ["First action right now","Second step","Third step"],
  "focusBlocks": [{"title":"Deep Work","duration":"90 min","startSuggestion":"9:00 AM","type":"deep"}]
}`

  try {
    const text = await callGemini(prompt, true)
    const plan = JSON.parse(cleanJSON(text)) as TaskPlan
    if (!plan.summary) throw new Error('Invalid plan')
    return plan
  } catch {
    return fallbackPlan(task)
  }
}

// ── Fallback rescue plan ──────────────────────────────────────────────────────
function fallbackRescue(task: ParsedTask, hoursLeft: number): RescuePlan {
  const prob = hoursLeft > 8 ? 75 : hoursLeft > 4 ? 55 : hoursLeft > 2 ? 35 : 20
  return {
    assessment: `You have ${Math.round(hoursLeft)} hours left for "${task.name}". Focus on delivering the minimum viable version.`,
    criticalPath: [
      'Immediately identify the core deliverable — what is the minimum acceptable output?',
      'Cut scope ruthlessly — remove anything that is not essential',
      'Start executing the most important piece right now',
      'Set a hard stop 30 minutes before deadline to review and submit',
    ],
    shortcuts: [
      'Use templates instead of building from scratch',
      'Bullet points are acceptable — skip perfect formatting',
      'Delegate any non-essential parts if possible',
    ],
    dropableItems: [
      'Extra polish and formatting',
      'Nice-to-have features or sections',
      'Extensive research — use what you already know',
    ],
    hourlyPlan: Array.from({ length: Math.min(Math.round(hoursLeft), 8) }, (_, i) => ({
      hour: `Hour ${i + 1}`,
      action: i === 0 ? 'Define exactly what done looks like — write it down'
        : i === Math.min(Math.round(hoursLeft), 8) - 1 ? 'Final review and submit — do not keep editing'
        : `Execute core section ${i} — stay focused, no distractions`,
    })),
    successProbability: prob,
    motivationBoost: `You have done hard things before. Focus on done, not perfect. Every minute you work now is a minute that counts.`,
  }
}

// ── Generate rescue plan ──────────────────────────────────────────────────────
export async function generateRescuePlan(task: ParsedTask, hoursLeft: number): Promise<RescuePlan> {
  const prompt = `EMERGENCY. Task critically at risk.
Task: ${task.name}
Deadline: ${task.deadline}
Hours remaining: ${hoursLeft}
Effort: ${task.effort}

Return ONLY valid JSON:
{
  "assessment": "honest 1-sentence assessment",
  "criticalPath": ["must-do step 1","must-do step 2","must-do step 3"],
  "shortcuts": ["shortcut 1","shortcut 2"],
  "dropableItems": ["droppable 1","droppable 2"],
  "hourlyPlan": [{"hour":"Hour 1","action":"specific action"}],
  "successProbability": 70,
  "motivationBoost": "energizing message"
}`

  try {
    const text = await callGemini(prompt, true)
    const plan = JSON.parse(cleanJSON(text)) as RescuePlan
    if (!plan.assessment) throw new Error('Invalid rescue plan')
    return plan
  } catch {
    return fallbackRescue(task, hoursLeft)
  }
}

// ── Generate daily summary ────────────────────────────────────────────────────
export async function generateDailySummary(
  tasks: ParsedTask[], completedCount: number, totalCount: number
): Promise<DailySummary> {
  const criticalTasks = tasks.filter(t => t.urgency === 'critical')
  const hour = new Date().getHours()
  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
  const rate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const prompt = `Generate a productivity summary. ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.
Pending: ${tasks.length}, Completed: ${completedCount}, Critical: ${criticalTasks.map(t => t.name).join(', ') || 'none'}

Return ONLY valid JSON:
{
  "greeting": "Good ${timeOfDay}! one-sentence motivating opener",
  "topPriority": "single most important task name",
  "riskAlert": "urgent warning if critical tasks exist, or null",
  "completionRate": ${rate},
  "nudge": "one actionable suggestion",
  "overwhelmLevel": "calm|busy|stressed|overwhelmed",
  "suggestedFocus": "what to focus on today"
}`

  try {
    const text = await callGemini(prompt)
    const summary = JSON.parse(cleanJSON(text)) as DailySummary
    if (!summary.greeting) throw new Error('Invalid summary')
    return summary
  } catch {
    const overwhelm = tasks.length > 10 ? 'overwhelmed' : tasks.length > 6 ? 'stressed' : tasks.length > 3 ? 'busy' : 'calm'
    return {
      greeting: `Good ${timeOfDay}! You have ${tasks.length} tasks to tackle today.`,
      topPriority: criticalTasks[0]?.name || tasks[0]?.name || 'Add your first task',
      riskAlert: criticalTasks.length > 0 ? `⚠️ ${criticalTasks[0].name} is critical — act now` : null,
      completionRate: rate,
      nudge: tasks.length > 0 ? 'Start with the most critical task for 25 minutes right now.' : 'Add your tasks to get started with AI planning.',
      overwhelmLevel: overwhelm,
      suggestedFocus: criticalTasks[0]?.name || tasks[0]?.category || 'Getting started',
    }
  }
}

// ── Confidence score ──────────────────────────────────────────────────────────
export async function getConfidenceScore(
  task: ParsedTask,
  userHistory: { completed: number; total: number }
): Promise<{ score: number; reasoning: string; tips: string[] }> {
  const rate = userHistory.total > 0 ? Math.round((userHistory.completed / userHistory.total) * 100) : 50
  const prompt = `Commitment confidence for:
Task: ${task.name}, Deadline: ${task.deadline}, Effort: ${task.effort}, User completion rate: ${rate}%

Return ONLY valid JSON:
{"score": 72, "reasoning": "one sentence", "tips": ["tip 1","tip 2","tip 3"]}`

  try {
    const text = await callGemini(prompt)
    const result = JSON.parse(cleanJSON(text))
    if (typeof result.score !== 'number') throw new Error('Invalid')
    return result
  } catch {
    const score = Math.round((rate * 0.6) + (task.urgency === 'low' ? 20 : task.urgency === 'medium' ? 10 : 0))
    return {
      score: Math.min(95, Math.max(20, score)),
      reasoning: `Based on your ${rate}% completion rate and the ${task.effort} effort required.`,
      tips: [
        'Break the task into 25-minute focused sessions',
        'Set a specific time today to start — not "later"',
        'Tell someone about your deadline to create accountability',
      ],
    }
  }
}
