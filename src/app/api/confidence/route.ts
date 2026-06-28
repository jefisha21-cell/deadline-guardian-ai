import { NextRequest, NextResponse } from 'next/server'
import { getConfidenceScore } from '@/lib/gemini'
import { getUserTasks } from '@/lib/firestore'

export async function POST(req: NextRequest) {
  try {
    const { task, userId } = await req.json()
    if (!task || !userId) {
      return NextResponse.json({ error: 'task and userId required' }, { status: 400 })
    }

    const allTasks = await getUserTasks(userId)
    const completed = allTasks.filter(t => t.status === 'completed').length
    const total = allTasks.length

    const result = await getConfidenceScore(task, { completed, total })
    return NextResponse.json(result)
  } catch (err: any) {
    console.error('Confidence score error:', err)
    return NextResponse.json({ error: err.message || 'Failed to calculate confidence' }, { status: 500 })
  }
}
