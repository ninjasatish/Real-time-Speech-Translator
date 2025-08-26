import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const { text, sourceLang, targetLang, context, model } = await request.json()

    if (!text || !sourceLang || !targetLang) {
      return NextResponse.json(
        { error: 'Missing required fields: text, sourceLang, targetLang' },
        { status: 400 }
      )
    }

    if (!process.env.GOOGLE_API_KEY) {
      return NextResponse.json(
        { error: 'Google API key not configured' },
        { status: 500 }
      )
    }

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY)
    const geminiModel = genAI.getGenerativeModel({ model: (model as string) || 'gemini-2.5-flash-lite' })

    const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. 
    ${context ? `Context: ${context}` : ''}
    
    Text to translate: "${text}"
    
    Please provide only the translated text without any additional formatting or explanations.`

    const result = await geminiModel.generateContent(prompt)
    const translatedText = result.response.text().trim()

    if (!translatedText) {
      return NextResponse.json(
        { error: 'Translation failed - empty response' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      translatedText,
      sourceLang,
      targetLang,
      confidence: 0.9,
      timestamp: Date.now(),
      provider: 'gemini',
    })

  } catch (error: any) {
    console.error('Translation error:', error)
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    )
  }
}
