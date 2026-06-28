import { NextRequest, NextResponse } from 'next/server'
import { generateDailySummary } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const { tasks, completedCount, totalCount } = await req.json()
    const summary = await generateDailySummary(tasks || [], completedCount || 0, totalCount || 0)
    return NextResponse.json(summary)
  } catch (err: any) {
    console.error('Summary error:', err)
    return NextResponse.json({ error: err.message || 'Failed to generate summary' }, { status: 500 })
  }
}
