export interface AudioConfig {
  sampleRate: number
  channels: number
  bufferSize: number
}

export interface VADConfig {
  silenceThreshold: number
  speechThreshold: number
  silenceTimeout: number
  speechTimeout: number
}

export interface AudioLevel {
  level: number
  isSpeaking: boolean
  timestamp: number
}

export interface RecordingState {
  isRecording: boolean
  isPaused: boolean
  duration: number
  audioLevel: number
  isSpeaking?: boolean
  hasPermission: boolean
  error: string | null
}

export interface AudioChunk {
  data: Float32Array
  timestamp: number
  duration: number
}

export interface SpeechRecognitionResult {
  transcript: string
  confidence: number
  isFinal: boolean
  timestamp: number
}

export interface WebSpeechConfig {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
}
