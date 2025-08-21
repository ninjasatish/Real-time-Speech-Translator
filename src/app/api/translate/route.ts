import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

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

    if (!process.env.OPENAI_API_KEY) {
      // Dev fallback: echo text when no API key is set, so UI remains usable
      return NextResponse.json({
        translatedText: text,
        sourceLang,
        targetLang,
        confidence: 0.5,
        timestamp: Date.now(),
        mock: true,
      })
    }

    const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. 
    ${context ? `Context: ${context}` : ''}
    
    Text to translate: "${text}"
    
    Please provide only the translated text without any additional formatting or explanations.`

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    let translatedText: string | undefined
    try {
      const completion = await openai.chat.completions.create({
        model: (model as string) || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a professional translator. Provide accurate and natural translations.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
        temperature: 0.3,
      })
      translatedText = completion.choices[0]?.message?.content?.trim()
      if (translatedText) {
        return NextResponse.json({
          translatedText,
          sourceLang,
          targetLang,
          confidence: 0.9,
          timestamp: Date.now(),
          provider: 'openai',
        })
      }
    } catch (primaryError: any) {
      const isQuota = primaryError?.status === 429 || primaryError?.code === 'insufficient_quota'
      if (!isQuota) {
        try {
          // Fallback model only when not a quota issue
          const completion2 = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'system', content: 'You are a professional translator. Provide accurate and natural translations.' },
              { role: 'user', content: prompt },
            ],
            max_tokens: 500,
            temperature: 0.3,
          })
          translatedText = completion2.choices[0]?.message?.content?.trim()
          if (translatedText) {
            return NextResponse.json({
              translatedText,
              sourceLang,
              targetLang,
              confidence: 0.85,
              timestamp: Date.now(),
              provider: 'openai',
            })
          }
        } catch (fallbackError) {
          if ((fallbackError as any)?.status !== 429) {
            console.error('Translation provider error:', primaryError, fallbackError)
          }
        }
      }
    }

    // Public fallback providers when OpenAI is not available or quota exceeded
    // Prefer faster free endpoints first
    if (!translatedText) {
      try {
        const resp = await fetch('https://libretranslate.com/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ q: text, source: sourceLang || 'auto', target: targetLang, format: 'text' }),
        })
        if (resp.ok) {
          const data: any = await resp.json()
          translatedText = (data?.translatedText || data?.translated_text || '').toString().trim()
          if (translatedText) {
            return NextResponse.json({
              translatedText,
              sourceLang,
              targetLang,
              confidence: 0.75,
              timestamp: Date.now(),
              provider: 'libretranslate',
            })
          }
        }
      } catch {}
    }

    if (!translatedText) {
      try {
        const qp = new URLSearchParams({ q: text, langpair: `${sourceLang || 'en'}|${targetLang}` })
        const resp2 = await fetch(`https://api.mymemory.translated.net/get?${qp.toString()}`)
        if (resp2.ok) {
          const data2: any = await resp2.json()
          translatedText = (data2?.responseData?.translatedText || '').toString().trim()
          if (translatedText) {
            return NextResponse.json({
              translatedText,
              sourceLang,
              targetLang,
              confidence: 0.7,
              timestamp: Date.now(),
              provider: 'mymemory',
            })
          }
        }
      } catch {}
    }

    if (!translatedText) {
      // As last resort, return the original text
      return NextResponse.json({
        translatedText: text,
        sourceLang,
        targetLang,
        confidence: 0.5,
        timestamp: Date.now(),
        mock: true,
      })
    }

    return NextResponse.json({
      translatedText,
      sourceLang,
      targetLang,
      confidence: 0.9, // OpenAI doesn't provide confidence scores
      timestamp: Date.now(),
    })

  } catch (error: any) {
    // Avoid noisy logs on predictable 429 quota issues; still return a 500
    if (error?.status !== 429) {
      console.error('Translation error:', error)
    }
    return NextResponse.json(
      { error: 'Translation failed' },
      { status: 500 }
    )
  }
}
