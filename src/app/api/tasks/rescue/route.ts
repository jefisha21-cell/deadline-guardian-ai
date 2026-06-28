import { NextRequest, NextResponse } from 'next/server'
import { generateRescuePlan } from '@/lib/gemini'
import { savePlan, updateTask } from '@/lib/firestore'
import { v4 as uuidv4 } from 'uuid'

export async function POST(req: NextRequest) {
  try {
    const { task, userId } = await req.json()
    if (!task || !userId) {
      return NextResponse.json({ error: 'task and userId required' }, { status: 400 })
    }

    const deadline = new Date(task.deadline)
    const now = new Date()
    const hoursLeft = Math.max(0, (deadline.getTime() - now.getTime()) / (1000 * 60 * 60))

    const rescuePlan = await generateRescuePlan(task, Math.round(hoursLeft))

    const planDoc = {
      id: uuidv4(),
      taskId: task.id,
      userId,
      summary: rescuePlan.assessment,
      estimatedHours: hoursLeft,
      timeline: [],
      quickStartChecklist: rescuePlan.criticalPath,
      focusBlocks: [],
      isRescuePlan: true,
      rescueData: rescuePlan,
      createdAt: new Date().toISOString(),
    }

    await savePlan(planDoc)
    if (task.id) {
      await updateTask(task.id, { status: 'rescue' })
    }

    return NextResponse.json(planDoc)
  } catch (err: any) {
    console.error('Rescue plan error:', err)
    return NextResponse.json({ error: err.message || 'Failed to generate rescue plan' }, { status: 500 })
  }
}
