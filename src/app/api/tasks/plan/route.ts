import { NextRequest, NextResponse } from 'next/server'
import { generateTaskPlan } from '@/lib/gemini'
import { savePlan } from '@/lib/firestore'
import { v4 as uuidv4 } from 'uuid'

export async function POST(req: NextRequest) {
  try {
    const { task, userId } = await req.json()
    if (!task || !userId) {
      return NextResponse.json({ error: 'task and userId required' }, { status: 400 })
    }

    const plan = await generateTaskPlan(task)
    const planDoc = {
      id: uuidv4(),
      taskId: task.id || 'unknown',
      userId,
      ...plan,
      isRescuePlan: false,
      createdAt: new Date().toISOString(),
    }

    await savePlan(planDoc)
    return NextResponse.json(planDoc)
  } catch (err: any) {
    console.error('Generate plan error:', err)
    return NextResponse.json({ error: err.message || 'Failed to generate plan' }, { status: 500 })
  }
}
