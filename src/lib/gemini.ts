import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

export const geminiPro = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
export const geminiFlash = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

export interface ParsedTask {
  name: string
  deadline: string        // ISO date string
  category: string        // work | study | personal | finance | health | other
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

// Parse natural language task input
export async function parseTaskInput(input: string): Promise<ParsedTask> {
  const today = new Date().toISOString().split('T')[0]
  const prompt = `Today is ${today}. Parse this task input and return ONLY valid JSON (no markdown, no explanation):
"${input}"

Return this exact JSON structure:
{
  "name": "clear task name",
  "deadline": "YYYY-MM-DD",
  "category": "work|study|personal|finance|health|other",
  "urgency": "low|medium|high|critical",
  "effort": "quick|moderate|heavy|massive",
  "description": "brief description of what needs to be done",
  "tags": ["tag1", "tag2"]
}

Rules:
- If no deadline mentioned, infer from context or set 7 days from today
- urgency: critical=today/tomorrow, high=within 3 days, medium=within week, low=more than week
- effort: quick=<2h, moderate=2-8h, heavy=8-24h, massive=24h+`

  const result = await geminiFlash.generateContent(prompt)
  const text = result.response.text().trim()
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  return JSON.parse(clean) as ParsedTask
}

// Generate full task plan
export async function generateTaskPlan(task: ParsedTask): Promise<TaskPlan> {
  const today = new Date().toISOString().split('T')[0]
  const prompt = `Today is ${today}. Create a detailed execution plan for this task:
Name: ${task.name}
Deadline: ${task.deadline}
Category: ${task.category}
Effort: ${task.effort}
Description: ${task.description}

Return ONLY valid JSON (no markdown):
{
  "summary": "2-sentence plan overview",
  "estimatedHours": 4,
  "subtasks": [
    {"id": "1", "title": "subtask name", "duration": "30 min", "priority": 1, "dependencies": []}
  ],
  "timeline": [
    {"day": 1, "label": "Day 1 - Research & Setup", "tasks": ["subtask 1", "subtask 2"]}
  ],
  "quickStartChecklist": ["First thing to do right now", "Second step", "Third step"],
  "focusBlocks": [
    {"title": "Deep Work Block", "duration": "90 min", "startSuggestion": "9:00 AM", "type": "deep"}
  ]
}`

  const result = await geminiPro.generateContent(prompt)
  const text = result.response.text().trim()
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  return JSON.parse(clean) as TaskPlan
}

// Calculate risk score 0-100
export function calculateRiskScore(task: ParsedTask): number {
  const now = new Date()
  const deadline = new Date(task.deadline)
  const daysLeft = Math.max(0, (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

  const effortMap = { quick: 0.25, moderate: 1, heavy: 3, massive: 7 }
  const effortDays = effortMap[task.effort]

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

// Generate rescue plan
export async function generateRescuePlan(task: ParsedTask, hoursLeft: number): Promise<RescuePlan> {
  const prompt = `EMERGENCY RESCUE MODE. Task is critically at risk.
Task: ${task.name}
Deadline: ${task.deadline}
Hours remaining: ${hoursLeft}
Effort level: ${task.effort}

Create an emergency execution plan. Return ONLY valid JSON:
{
  "assessment": "honest 1-sentence situation assessment",
  "criticalPath": ["absolute must-do step 1", "must-do step 2"],
  "shortcuts": ["shortcut or scope reduction 1", "shortcut 2"],
  "dropableItems": ["nice-to-have that can be dropped"],
  "hourlyPlan": [
    {"hour": "Hour 1", "action": "specific action to take"}
  ],
  "successProbability": 75,
  "motivationBoost": "short energizing message"
}`

  const result = await geminiPro.generateContent(prompt)
  const text = result.response.text().trim()
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  return JSON.parse(clean) as RescuePlan
}

// Generate daily summary
export async function generateDailySummary(
  tasks: ParsedTask[],
  completedCount: number,
  totalCount: number
): Promise<DailySummary> {
  const criticalTasks = tasks.filter(t => t.urgency === 'critical')
  const prompt = `Generate a daily productivity summary. Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.
Tasks today: ${totalCount}, completed: ${completedCount}
Critical tasks: ${criticalTasks.map(t => t.name).join(', ') || 'none'}
All pending tasks: ${tasks.map(t => `${t.name} (${t.urgency})`).join(', ') || 'none'}

Return ONLY valid JSON:
{
  "greeting": "personalized morning greeting",
  "topPriority": "single most important task to focus on",
  "riskAlert": "urgent warning if any task is critical, or null",
  "completionRate": 60,
  "nudge": "one actionable nudge for today",
  "overwhelmLevel": "calm|busy|stressed|overwhelmed",
  "suggestedFocus": "suggested focus area for the day"
}`

  const result = await geminiFlash.generateContent(prompt)
  const text = result.response.text().trim()
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  return JSON.parse(clean) as DailySummary
}

// Commitment confidence score
export async function getConfidenceScore(task: ParsedTask, userHistory: {completed: number, total: number}): Promise<{score: number, reasoning: string, tips: string[]}> {
  const completionRate = userHistory.total > 0 ? Math.round((userHistory.completed / userHistory.total) * 100) : 50
  const prompt = `Assess commitment confidence for this deadline.
Task: ${task.name}
Deadline: ${task.deadline}
Effort: ${task.effort}
User's historical completion rate: ${completionRate}%

Return ONLY valid JSON:
{
  "score": 72,
  "reasoning": "one sentence explanation",
  "tips": ["tip to improve success 1", "tip 2", "tip 3"]
}`

  const result = await geminiFlash.generateContent(prompt)
  const text = result.response.text().trim()
  const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  return JSON.parse(clean)
}
