import { Language } from '@/lib/types/translation'

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית' },
]

export const DEFAULT_LANGUAGES = {
  source: 'en',
  target: 'hi',
}

export const AUDIO_CONFIG = {
  sampleRate: 16000,
  channels: 1,
  bufferSize: 4096,
}

export const VAD_CONFIG = {
  silenceThreshold: 0.1,
  speechThreshold: 0.3,
  silenceTimeout: 1000,
  speechTimeout: 500,
}

export const WEB_SPEECH_CONFIG = {
  continuous: true,
  interimResults: true,
  maxAlternatives: 1,
}

export const TRANSLATION_MODELS = {
  'gpt-4o-mini': 'gpt-4o-mini',
  'gpt-3.5-turbo': 'gpt-3.5-turbo',
} as const

export const APP_CONFIG = {
  name: 'Speech Translator',
  version: '0.1.0',
  maxTranscriptLength: 1000,
  rollingWindowChars: 4000,
  flushChunkChars: 2000,
  autoSaveInterval: 30000, // 30 seconds
}

export const ERROR_MESSAGES = {
  MICROPHONE_PERMISSION_DENIED: 'Microphone permission denied. Please allow microphone access to use this app.',
  AUDIO_CONTEXT_FAILED: 'Failed to initialize audio context. Please refresh the page.',
  SPEECH_RECOGNITION_NOT_SUPPORTED: 'Speech recognition is not supported in this browser.',
  TRANSLATION_FAILED: 'Translation failed. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
} as const
