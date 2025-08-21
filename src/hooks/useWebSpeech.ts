'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { WebSpeechConfig, SpeechRecognitionResult } from '@/lib/types/audio'

function getSpeechRecognitionCtor(): any | null {
  if (typeof window === 'undefined') return null
  const w = window as any
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}

export function useWebSpeech(config?: Partial<WebSpeechConfig>) {
  const RecognitionCtor = getSpeechRecognitionCtor()
  const isSupported = !!RecognitionCtor

  const [isActive, setIsActive] = useState(false)
  const [language, setLanguage] = useState<string>(config?.lang || 'en')
  const recognitionRef = useRef<any | null>(null)

  const start = useCallback(
    (onResult?: (res: SpeechRecognitionResult) => void) => {
      if (!isSupported || isActive) return
      const rec: any = new RecognitionCtor()
      recognitionRef.current = rec
      rec.continuous = config?.continuous ?? true
      rec.interimResults = config?.interimResults ?? true
      rec.maxAlternatives = config?.maxAlternatives ?? 1
      rec.lang = language
      

      rec.onresult = (event: any) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          const transcript = result[0]?.transcript ?? ''
          const confidence = result[0]?.confidence ?? 0.8
          const isFinal = result.isFinal === true
          onResult?.({ transcript, confidence, isFinal, timestamp: Date.now() })
        }
      }

      rec.onerror = () => {
        // allow retry later
        setIsActive(false)
      }
      rec.onend = () => {
        setIsActive(false)
      }

      rec.start()
      setIsActive(true)
    },
    [RecognitionCtor, config?.continuous, config?.interimResults, config?.maxAlternatives, isActive, isSupported, language]
  )

  const stop = useCallback(() => {
    const rec = recognitionRef.current
    if (rec) {
      try { rec.onresult = null } catch {}
      try { rec.stop() } catch {}
    }
    recognitionRef.current = null
    setIsActive(false)
    
  }, [])

  useEffect(() => () => stop(), [stop])

  return { isSupported, isActive, start, stop, language, setLanguage }
}


