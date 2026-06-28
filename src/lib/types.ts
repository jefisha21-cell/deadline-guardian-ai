export type RiskLabel = 'Safe' | 'Watch' | 'At Risk' | 'Critical'
export type TaskCategory = 'work' | 'study' | 'personal' | 'finance' | 'health' | 'other'
export type TaskUrgency = 'low' | 'medium' | 'high' | 'critical'
export type TaskEffort = 'quick' | 'moderate' | 'heavy' | 'massive'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue' | 'rescue'

export interface Task {
  id: string
  userId: string
  name: string
  description: string
  deadline: string          // ISO date
  category: TaskCategory
  urgency: TaskUrgency
  effort: TaskEffort
  status: TaskStatus
  riskScore: number
  riskLabel: RiskLabel
  tags: string[]
  rawInput: string
  calendarEventId?: string
  googleTaskId?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export interface Subtask {
  id: string
  taskId: string
  userId: string
  title: string
  duration: string
  priority: number
  dependencies: string[]
  completed: boolean
  completedAt?: string
  createdAt: string
}

export interface TaskPlan {
  id: string
  taskId: string
  userId: string
  summary: string
  estimatedHours: number
  timeline: TimelineBlock[]
  quickStartChecklist: string[]
  focusBlocks: FocusBlock[]
  isRescuePlan: boolean
  rescueData?: RescueData
  createdAt: string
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

export interface RescueData {
  assessment: string
  criticalPath: string[]
  shortcuts: string[]
  dropableItems: string[]
  hourlyPlan: { hour: string; action: string }[]
  successProbability: number
  motivationBoost: string
}

export interface Alert {
  id: string
  userId: string
  taskId: string
  taskName: string
  type: 'reminder' | 'risk_escalation' | 'rescue' | 'nudge' | 'completion'
  message: string
  read: boolean
  createdAt: string
}

export interface ActivityLog {
  id: string
  userId: string
  taskId?: string
  action: string
  detail: string
  createdAt: string
}

export interface UserProfile {
  uid: string
  email: string
  displayName: string
  photoURL: string
  fcmToken?: string
  calendarConnected: boolean
  notificationsEnabled: boolean
  createdAt: string
  preferences: {
    workingHoursStart: string
    workingHoursEnd: string
    timezone: string
    escalationThreshold: number
  }
}

export interface DashboardStats {
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  criticalTasks: number
  completionRate: number
  streakDays: number
  overwhelmLevel: 'calm' | 'busy' | 'stressed' | 'overwhelmed'
}
