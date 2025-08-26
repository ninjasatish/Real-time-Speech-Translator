import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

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

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: 'Groq API key not configured' },
        { status: 500 }
      )
    }

    // Convert File to Buffer
    const bytes = await audioFile.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const groqClient = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    })

    const transcription = await groqClient.audio.transcriptions.create({
      file: new File([buffer], audioFile.name, { type: audioFile.type }),
      model: 'whisper-large-v3',
      language: language || undefined,
    })

    return NextResponse.json({
      transcript: transcription.text,
      confidence: 0.9, // Groq doesn't provide word-level confidence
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
