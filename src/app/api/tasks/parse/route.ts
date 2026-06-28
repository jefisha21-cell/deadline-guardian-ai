import { NextRequest, NextResponse } from 'next/server'
import { parseTaskInput, calculateRiskScore, getRiskLabel } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json()
    if (!input?.trim()) {
      return NextResponse.json({ error: 'Input is required' }, { status: 400 })
    }

    const parsed = await parseTaskInput(input)
    const riskScore = calculateRiskScore(parsed)
    const riskLabel = getRiskLabel(riskScore)

    return NextResponse.json({ ...parsed, riskScore, riskLabel })
  } catch (err: any) {
    console.error('Parse task error:', err)
    return NextResponse.json({ error: err.message || 'Failed to parse task' }, { status: 500 })
  }
}
