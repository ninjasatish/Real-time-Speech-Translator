'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useWebSpeech } from '@/hooks/useWebSpeech'
import { APP_CONFIG } from '@/lib/utils/constants'
import { ensureTerminalPunctuation } from '@/lib/utils/helpers'
import { useTranslation } from '@/context/TranslationContext'

export default function WebSpeechRecognition() {
  const { state, dispatch } = useTranslation()
  const { sourceLang } = state.translation
  const { isSupported, isActive, start, stop, setLanguage } = useWebSpeech({ lang: sourceLang })
  const [interim, setInterim] = useState('')
  const debounceTimer = useRef<number | null>(null)
  const startedRef = useRef(false)
  const sessionIdRef = useRef<string | null>(null)
  const sessionTextRef = useRef<string>('')
  const sessionTranslatedRef = useRef<string>('')
  const inFlightAbort = useRef<AbortController | null>(null)
  const translationCacheRef = useRef<Map<string, string>>(new Map())
  const lastCommittedIndexRef = useRef<number>(0)
  const lastSpeechMsRef = useRef<number>(Date.now())
  const SILENCE_COMMIT_MS = state.settings.silenceCommitMs ?? 600
  const PUNCT_HEURISTIC_REGEX = /[\.!?;:,…。？！]/
  const historyRef = useRef<{ original: string; translated: string }[]>([])
  const ROLLING_WINDOW_CHARS = APP_CONFIG?.rollingWindowChars ?? 4000
  const FLUSH_CHUNK_CHARS = APP_CONFIG?.flushChunkChars ?? 2000

  // keep hook lang in sync
  useEffect(() => {
    setLanguage(sourceLang)
  }, [sourceLang, setLanguage])

  // Auto start/stop with recording
  useEffect(() => {
    if (!isSupported) return
    if (state.recording.isRecording && !startedRef.current) {
      startedRef.current = true
      // initialize session state and create a single entry in the list
      sessionIdRef.current = Math.random().toString(36).slice(2)
      sessionTextRef.current = ''
      sessionTranslatedRef.current = ''
      dispatch({
        type: 'ADD_TRANSCRIPT_ENTRY',
        payload: {
          id: sessionIdRef.current,
          originalText: '',
          translatedText: '',
          sourceLang: state.translation.sourceLang,
          targetLang: state.translation.targetLang,
          timestamp: Date.now(),
          confidence: 0.8,
          isFinal: false,
          isTranslating: false,
        } as any,
      })
      const onResult = async (res: any) => {
        if (res.isFinal) {
          const addition = res.transcript.trim()
          if (addition) {
            sessionTextRef.current = sessionTextRef.current
              ? `${sessionTextRef.current} ${addition}`
              : addition
          }
          // boundary reached: commit index to end of accumulated text
          lastCommittedIndexRef.current = (sessionTextRef.current || '').length
          lastSpeechMsRef.current = Date.now()

          // cancel pending interim debounce since we're finalizing this segment
          if (debounceTimer.current) window.clearTimeout(debounceTimer.current)

          // reflect accumulated original text
          dispatch({
            type: 'UPDATE_ENTRY',
            payload: {
              id: sessionIdRef.current as string,
              patch: {
                originalText: sessionTextRef.current,
                confidence: res.confidence,
                timestamp: res.timestamp,
                isTranslating: true,
              },
            },
          })

          // Translate only the new final segment so punctuation applies per segment
          try {
            if (!addition) {
              dispatch({ type: 'UPDATE_ENTRY', payload: { id: sessionIdRef.current as string, patch: { isTranslating: false } } })
            } else {
              if (inFlightAbort.current) inFlightAbort.current.abort()
              inFlightAbort.current = new AbortController()

              const cached = translationCacheRef.current.get(addition)
              if (cached) {
                sessionTranslatedRef.current = `${sessionTranslatedRef.current}${sessionTranslatedRef.current ? ' ' : ''}${cached}`.trim()
                dispatch({ type: 'UPDATE_ENTRY', payload: { id: sessionIdRef.current as string, patch: { translatedText: sessionTranslatedRef.current, isTranslating: false } } })
              } else {
                const t0 = performance.now()
                const r = await fetch('/api/translate', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    text: addition,
                    sourceLang: state.translation.sourceLang,
                    targetLang: state.translation.targetLang,
                    model: state.settings.translationModel,
                  }),
                  signal: inFlightAbort.current.signal,
                })
                if (r.ok) {
                  const data = await r.json()
                  const raw = (data.translatedText || '').toString().trim()
                  const translated = ensureTerminalPunctuation(raw, addition, state.translation.targetLang)
                  translationCacheRef.current.set(addition, translated)
                  sessionTranslatedRef.current = `${sessionTranslatedRef.current}${sessionTranslatedRef.current ? ' ' : ''}${translated}`.trim()
                  dispatch({ type: 'UPDATE_ENTRY', payload: { id: sessionIdRef.current as string, patch: { translatedText: sessionTranslatedRef.current, isTranslating: false } } })
                  const dt = Math.max(0, Math.round(performance.now() - t0))
                  const { averageMs, samples } = state.latency
                  const newAvg = Math.round((averageMs * samples + dt) / Math.max(1, samples + 1))
                  dispatch({ type: 'UPDATE_LATENCY', payload: { lastMs: dt, averageMs: newAvg, samples: samples + 1 } })
                } else {
                  dispatch({ type: 'UPDATE_ENTRY', payload: { id: sessionIdRef.current as string, patch: { isTranslating: false } } })
                }
              }
            }
          } catch {
            dispatch({ type: 'UPDATE_ENTRY', payload: { id: sessionIdRef.current as string, patch: { isTranslating: false } } })
          }
          setInterim('')
        } else {
          setInterim(res.transcript)
          const display = `${sessionTextRef.current}${sessionTextRef.current ? ' ' : ''}${res.transcript}`.trim()
          // punctuation heuristic: auto-commit when boundary seen in interim
          if (PUNCT_HEURISTIC_REGEX.test(res.transcript.slice(-1))) {
            lastCommittedIndexRef.current = display.length
          }
          lastSpeechMsRef.current = Date.now()
          dispatch({
            type: 'UPDATE_ENTRY',
            payload: {
              id: sessionIdRef.current as string,
              patch: {
                originalText: display,
                translatedText: sessionTranslatedRef.current,
                confidence: res.confidence,
                timestamp: res.timestamp,
                isFinal: false,
              },
            },
          })

          // Debounced interim translation for combined text (phrase-level)
          if (debounceTimer.current) window.clearTimeout(debounceTimer.current)
          debounceTimer.current = window.setTimeout(async () => {
            const text = display
            if (!text) return
            try {
              if (inFlightAbort.current) inFlightAbort.current.abort()
              inFlightAbort.current = new AbortController()
              const endsAtBoundary = PUNCT_HEURISTIC_REGEX.test(text.slice(-1))
              const newPortion = text.substring(lastCommittedIndexRef.current).trim()
              if (!newPortion) return
              // commit on silence
              const silentLongEnough = Date.now() - lastSpeechMsRef.current > SILENCE_COMMIT_MS
              if (!endsAtBoundary && !silentLongEnough && newPortion.length < 12) return

              // rolling window: if live text grows too large, flush to history and keep tail
              if (sessionTextRef.current.length > ROLLING_WINDOW_CHARS) {
                historyRef.current.push({ original: sessionTextRef.current, translated: sessionTranslatedRef.current })
                const keepTail = sessionTextRef.current.slice(-FLUSH_CHUNK_CHARS)
                sessionTextRef.current = keepTail
                sessionTranslatedRef.current = ''
                lastCommittedIndexRef.current = keepTail.length
                dispatch({
                  type: 'UPDATE_ENTRY',
                  payload: { id: sessionIdRef.current as string, patch: { originalText: keepTail, translatedText: '' } },
                })
              }

              // translate only the new phrase portion
              const cached = translationCacheRef.current.get(newPortion)
              if (cached) {
                sessionTranslatedRef.current = `${sessionTranslatedRef.current}${sessionTranslatedRef.current ? ' ' : ''}${cached}`.trim()
                lastCommittedIndexRef.current = text.length
                dispatch({ type: 'UPDATE_ENTRY', payload: { id: sessionIdRef.current as string, patch: { translatedText: sessionTranslatedRef.current } } })
                return
              }
              const t0 = performance.now()
              const r = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  text: newPortion,
                  sourceLang: state.translation.sourceLang,
                  targetLang: state.translation.targetLang,
                  model: state.settings.translationModel,
                }),
                signal: inFlightAbort.current.signal,
              })
              if (r.ok) {
                const data = await r.json()
                const raw = (data.translatedText || '').toString().trim()
                const translated = ensureTerminalPunctuation(raw, newPortion, state.translation.targetLang)
                translationCacheRef.current.set(newPortion, translated)
                sessionTranslatedRef.current = `${sessionTranslatedRef.current}${sessionTranslatedRef.current ? ' ' : ''}${translated}`.trim()
                lastCommittedIndexRef.current = text.length
                dispatch({ type: 'UPDATE_ENTRY', payload: { id: sessionIdRef.current as string, patch: { translatedText: sessionTranslatedRef.current } } })
                const dt = Math.max(0, Math.round(performance.now() - t0))
                const { averageMs, samples } = state.latency
                const newAvg = Math.round((averageMs * samples + dt) / Math.max(1, samples + 1))
                dispatch({ type: 'UPDATE_LATENCY', payload: { lastMs: dt, averageMs: newAvg, samples: samples + 1 } })
              }
            } catch {}
          }, 300)
        }
      }
      start(onResult)
      // store callback so we can auto-restart recognition if it stops
      ;(resultHandlerRef as any).current = onResult
    } else if (!state.recording.isRecording && startedRef.current) {
      // finalize the single session entry (no new card)
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current)
      const historyOriginal = historyRef.current.map(h => h.original).join(' ').trim()
      const historyTranslated = historyRef.current.map(h => h.translated).join(' ').trim()
      const finalOriginal = [historyOriginal, sessionTextRef.current || interim].filter(Boolean).join(' ').trim()
      const finalTranslated = [historyTranslated, sessionTranslatedRef.current].filter(Boolean).join(' ').trim()
      if (finalOriginal && sessionIdRef.current) {
        dispatch({
          type: 'UPDATE_ENTRY',
          payload: {
            id: sessionIdRef.current,
            patch: {
              originalText: finalOriginal,
              translatedText: finalTranslated,
              isFinal: true,
              isTranslating: false,
              timestamp: Date.now(),
            },
          },
        })
      }
      startedRef.current = false
      stop()
      setInterim('')
      sessionIdRef.current = null
      sessionTextRef.current = ''
      sessionTranslatedRef.current = ''
      historyRef.current = []
      if (inFlightAbort.current) inFlightAbort.current.abort()
    }
  }, [dispatch, isSupported, start, state.recording.isRecording, state.translation.sourceLang, state.translation.targetLang, stop])

  // Auto-restart recognition if the engine stops while still recording
  const resultHandlerRef = useRef<any>(null)

  // Hard guard: if interim grows too long without punctuation, force a commit periodically
  useEffect(() => {
    if (!state.recording.isRecording) return
    const id = window.setInterval(() => {
      const now = Date.now()
      const silentLongEnough = now - lastSpeechMsRef.current > SILENCE_COMMIT_MS * 2
      if (silentLongEnough && sessionTextRef.current.length - lastCommittedIndexRef.current > 50) {
        lastCommittedIndexRef.current = sessionTextRef.current.length
      }
    }, 1500)
    return () => window.clearInterval(id)
  }, [state.recording.isRecording])

  if (!isSupported) return null
  return null
}


