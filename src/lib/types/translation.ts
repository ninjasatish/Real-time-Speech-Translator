export interface Language {
  code: string
  name: string
  nativeName: string
}

export interface TranslationRequest {
  text: string
  sourceLang: string
  targetLang: string
  context?: string
}

export interface TranslationResponse {
  translatedText: string
  sourceLang: string
  targetLang: string
  confidence: number
  timestamp: number
  provider?: 'openai' | 'libretranslate' | 'mymemory' | 'mock'
}

export interface TranslationState {
  sourceLang: string
  targetLang: string
  isTranslating: boolean
  lastTranslation: TranslationResponse | null
  error: string | null
}

export interface LatencyStats {
  lastMs: number
  averageMs: number
  samples: number
}

export interface TranscriptEntry {
  id: string
  originalText: string
  translatedText: string
  sourceLang: string
  targetLang: string
  timestamp: number
  confidence: number
  isFinal: boolean
  isTranslating?: boolean
  provider?: 'openai' | 'libretranslate' | 'mymemory' | 'mock'
}

export interface TranscriptState {
  entries: TranscriptEntry[]
  isRecording: boolean
  currentEntry: TranscriptEntry | null
  totalDuration: number
}

export interface TranslationSettings {
  autoTranslate: boolean
  showConfidence: boolean
  preserveFormatting: boolean
  includePunctuation: boolean
  silenceCommitMs?: number
  translationModel: 'gemini-1.5-flash' | 'gemini-2.5-flash-lite' | 'gemini-2.5-flash' | 'gemini-2.5-pro'
}
