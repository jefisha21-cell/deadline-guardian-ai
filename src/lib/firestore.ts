import {
  collection, doc, setDoc, getDoc, getDocs, updateDoc,
  deleteDoc, query, where, orderBy, limit, onSnapshot,
  serverTimestamp, Timestamp, addDoc
} from 'firebase/firestore'
import { db } from './firebase'
import type { Task, Subtask, TaskPlan, Alert, ActivityLog, UserProfile } from './types'

// ── Users ──────────────────────────────────────────────────────────────────
export async function upsertUser(profile: Partial<UserProfile> & { uid: string }) {
  const ref = doc(db, 'users', profile.uid)
  await setDoc(ref, { ...profile, updatedAt: new Date().toISOString() }, { merge: true })
}

export async function getUser(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

// ── Tasks ──────────────────────────────────────────────────────────────────
export async function createTask(task: Task): Promise<void> {
  await setDoc(doc(db, 'tasks', task.id), task)
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  await updateDoc(doc(db, 'tasks', id), { ...updates, updatedAt: new Date().toISOString() })
}

export async function deleteTask(id: string): Promise<void> {
  await deleteDoc(doc(db, 'tasks', id))
}

export async function getTask(id: string): Promise<Task | null> {
  const snap = await getDoc(doc(db, 'tasks', id))
  return snap.exists() ? (snap.data() as Task) : null
}

export async function getUserTasks(userId: string): Promise<Task[]> {
  const q = query(
    collection(db, 'tasks'),
    where('userId', '==', userId),
    orderBy('deadline', 'asc')
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data() as Task)
}

export function subscribeToUserTasks(userId: string, cb: (tasks: Task[]) => void) {
  const q = query(
    collection(db, 'tasks'),
    where('userId', '==', userId),
    orderBy('deadline', 'asc')
  )
  return onSnapshot(q, snap => cb(snap.docs.map(d => d.data() as Task)))
}

// ── Subtasks ───────────────────────────────────────────────────────────────
export async function createSubtasks(subtasks: Subtask[]): Promise<void> {
  await Promise.all(subtasks.map(s => setDoc(doc(db, 'subtasks', s.id), s)))
}

export async function updateSubtask(id: string, updates: Partial<Subtask>): Promise<void> {
  await updateDoc(doc(db, 'subtasks', id), updates)
}

export async function getTaskSubtasks(taskId: string): Promise<Subtask[]> {
  const q = query(collection(db, 'subtasks'), where('taskId', '==', taskId), orderBy('priority'))
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data() as Subtask)
}

// ── Plans ──────────────────────────────────────────────────────────────────
export async function savePlan(plan: TaskPlan): Promise<void> {
  await setDoc(doc(db, 'plans', plan.id), plan)
}

export async function getTaskPlan(taskId: string): Promise<TaskPlan | null> {
  const q = query(collection(db, 'plans'), where('taskId', '==', taskId), limit(1))
  const snap = await getDocs(q)
  return snap.empty ? null : (snap.docs[0].data() as TaskPlan)
}

// ── Alerts ─────────────────────────────────────────────────────────────────
export async function createAlert(alert: Alert): Promise<void> {
  await setDoc(doc(db, 'alerts', alert.id), alert)
}

export async function getUserAlerts(userId: string): Promise<Alert[]> {
  const q = query(
    collection(db, 'alerts'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(20)
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data() as Alert)
}

export async function markAlertRead(id: string): Promise<void> {
  await updateDoc(doc(db, 'alerts', id), { read: true })
}

export function subscribeToAlerts(userId: string, cb: (alerts: Alert[]) => void) {
  const q = query(
    collection(db, 'alerts'),
    where('userId', '==', userId),
    where('read', '==', false),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, snap => cb(snap.docs.map(d => d.data() as Alert)))
}

// ── Activity Logs ──────────────────────────────────────────────────────────
export async function logActivity(log: ActivityLog): Promise<void> {
  await setDoc(doc(db, 'activityLogs', log.id), log)
}

export async function getUserActivity(userId: string, limitCount = 50): Promise<ActivityLog[]> {
  const q = query(
    collection(db, 'activityLogs'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  )
  const snap = await getDocs(q)
  return snap.docs.map(d => d.data() as ActivityLog)
}
