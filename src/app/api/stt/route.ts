import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File
    const language = formData.get('language') as string

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      )
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Convert File to Buffer
    const bytes = await audioFile.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const transcription = await openai.audio.transcriptions.create({
      file: new File([buffer], audioFile.name, { type: audioFile.type }),
      model: 'whisper-1',
      language: language || undefined,
      response_format: 'verbose_json',
    })

    return NextResponse.json({
      transcript: (transcription as any).text,
      confidence: (transcription as any).words?.[0]?.confidence ?? 0.8,
      language: (transcription as any).language,
      timestamp: Date.now(),
    })

  } catch (error) {
    console.error('STT error:', error)
    return NextResponse.json(
      { error: 'Speech-to-text failed' },
      { status: 500 }
    )
  }
}
