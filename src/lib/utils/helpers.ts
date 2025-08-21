import { Language } from '@/lib/types/translation'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString()
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export function findLanguageByCode(code: string, languages: Language[]): Language | undefined {
  return languages.find(lang => lang.code === code)
}

export function getLanguageName(code: string, languages: Language[]): string {
  const language = findLanguageByCode(code, languages)
  return language ? language.name : code
}

export function validateLanguageCode(code: string, languages: Language[]): boolean {
  return languages.some(lang => lang.code === code)
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function downloadTextAsFile(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text)
  }
  
  // Fallback for older browsers
  const textArea = document.createElement('textarea')
  textArea.value = text
  document.body.appendChild(textArea)
  textArea.select()
  try {
    document.execCommand('copy')
  } catch (err) {
    console.error('Failed to copy text: ', err)
  }
  document.body.removeChild(textArea)
  return Promise.resolve()
}

export function calculateConfidence(confidence: number): string {
  if (confidence >= 0.9) return 'Very High'
  if (confidence >= 0.7) return 'High'
  if (confidence >= 0.5) return 'Medium'
  if (confidence >= 0.3) return 'Low'
  return 'Very Low'
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

// Punctuation helpers for translated text
const TERMINAL_PUNCTUATION = /[\.\!\?…。！？]|[\u0964]/ // includes Hindi danda \u0964

function chooseSentenceTerminator(targetLang: string): string {
  if (targetLang === 'hi') return '।' // Hindi danda
  if (targetLang === 'zh' || targetLang === 'ja') return '。'
  return '.'
}

function chooseQuestionMark(targetLang: string): string {
  if (targetLang === 'ar') return '؟'
  return '?'
}

function inferDesiredTerminal(sourceText: string, targetLang: string): string {
  const s = (sourceText || '').trim()
  if (!s) return chooseSentenceTerminator(targetLang)
  const last = s[s.length - 1]
  if (last === '!' || last === '！') return '!'
  if (last === '?' || last === '？' || last === '؟') return chooseQuestionMark(targetLang)
  if (last === '।') return '।'
  if (last === '。') return '。'
  // rough heuristic: interrogatives (english only; acceptable for many sessions)
  const lower = s.toLowerCase()
  const looksQuestion = /\b(what|why|how|when|where|who|which|can|could|would|should|is|are|am|do|does|did)\b/.test(lower)
  if (looksQuestion) return chooseQuestionMark(targetLang)
  return chooseSentenceTerminator(targetLang)
}

function isQuestionLikelyByLang(text: string, lang: string): boolean {
  const lower = text.toLowerCase()
  const tables: Record<string, RegExp> = {
    en: /\b(what|why|how|when|where|who|which|can|could|would|should|is|are|am|do|does|did|will|shall)\b/,
    es: /\b(qué|por qué|como|cómo|cuándo|dónde|quién|quiénes|cuál|cuáles|puede|puedes|pueden|es|eres|son|está|están)\b/,
    fr: /\b(pourquoi|comment|quand|où|qui|quel|quelle|quels|quelles|est-ce que)\b/,
    de: /\b(warum|wie|wann|wo|wer|welcher|welche|welches|ist|sind|kann)\b/,
    it: /\b(perché|come|quando|dove|chi|quale|quali|è|sono|può)\b/,
    pt: /\b(por que|por quê|como|quando|onde|quem|qual|quais|é|são|pode)\b/,
    hi: /(क्या|क्यों|कैसे|कौन|कब|कहाँ|किस|किसका)/,
  }
  const regex = tables[lang]
  return regex ? regex.test(lower) : false
}

function applyLanguageSpecificEnclosures(text: string, isQuestion: boolean, isExclaim: boolean, lang: string): string {
  let out = text
  if (lang === 'es') {
    if (isQuestion && !/^\s*¿/.test(out)) out = `¿${out}`
    if (isExclaim && !/^\s*¡/.test(out)) out = `¡${out}`
  }
  return out
}

export function ensureTerminalPunctuation(translatedText: string, sourceText: string, targetLang: string): string {
  let t = (translatedText || '').trim()
  if (!t) return t
  const src = (sourceText || '').trim()

  const lastSrc = src.slice(-1)
  const endsQuestionSrc = ['?', '？', '؟'].includes(lastSrc)
  const endsExclaimSrc = ['!', '！'].includes(lastSrc)

  const isQuestion = endsQuestionSrc || isQuestionLikelyByLang(src, 'en') || isQuestionLikelyByLang(t, targetLang)
  const isExclaim = endsExclaimSrc

  // Replace incorrect terminal punctuation if it contradicts predicted type
  const lastT = t.slice(-1)
  const hasTerminal = TERMINAL_PUNCTUATION.test(lastT)
  if (isQuestion) {
    const q = chooseQuestionMark(targetLang)
    t = applyLanguageSpecificEnclosures(t.replace(/[\.!।。]$/u, ''), true, false, targetLang)
    if (!hasTerminal || lastT !== q) t = t.replace(/[\?？‎؟]?$/u, '').trimEnd() + q
    return t
  }
  if (isExclaim) {
    const ex = '!'
    t = applyLanguageSpecificEnclosures(t.replace(/[\.?।。]$/u, ''), false, true, targetLang)
    if (!hasTerminal || lastT !== ex) t = t.replace(/[!！]?$/u, '').trimEnd() + ex
    return t
  }

  if (!hasTerminal) {
    const desired = inferDesiredTerminal(src, targetLang)
    t = applyLanguageSpecificEnclosures(t, false, false, targetLang)
    return `${t}${desired}`
  }
  return applyLanguageSpecificEnclosures(t, false, false, targetLang)
}