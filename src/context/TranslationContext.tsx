'use client'

import React, { createContext, useContext, useReducer, ReactNode } from 'react'
import { 
  TranslationState, 
  TranscriptState, 
  TranslationSettings,
  TranscriptEntry,
  LatencyStats,
} from '@/lib/types/translation'
import { RecordingState } from '@/lib/types/audio'
import { DEFAULT_LANGUAGES, SUPPORTED_LANGUAGES } from '@/lib/utils/constants'

interface AppState {
  recording: RecordingState
  translation: TranslationState
  transcript: TranscriptState
  settings: TranslationSettings
  latency: LatencyStats
}

type AppAction =
  | { type: 'SET_RECORDING_STATE'; payload: Partial<RecordingState> }
  | { type: 'SET_TRANSLATION_STATE'; payload: Partial<TranslationState> }
  | { type: 'ADD_TRANSCRIPT_ENTRY'; payload: TranscriptEntry }
  | { type: 'UPDATE_CURRENT_ENTRY'; payload: Partial<TranscriptEntry> }
  | { type: 'UPDATE_ENTRY'; payload: { id: string; patch: Partial<TranscriptEntry> } }
  | { type: 'CLEAR_TRANSCRIPT' }
  | { type: 'SET_SETTINGS'; payload: Partial<TranslationSettings> }
  | { type: 'UPDATE_LATENCY'; payload: Partial<LatencyStats> }
  | { type: 'RESET_STATE' }

const initialState: AppState = {
  recording: {
    isRecording: false,
    isPaused: false,
    duration: 0,
    audioLevel: 0,
    hasPermission: false,
    error: null,
  },
  translation: {
    sourceLang: DEFAULT_LANGUAGES.source,
    targetLang: DEFAULT_LANGUAGES.target,
    isTranslating: false,
    lastTranslation: null,
    error: null,
  },
  transcript: {
    entries: [],
    isRecording: false,
    currentEntry: null,
    totalDuration: 0,
  },
  settings: {
    autoTranslate: true,
    showConfidence: true,
    preserveFormatting: true,
    includePunctuation: true,
    silenceCommitMs: 100,
    translationModel: 'gemini-2.5-flash-lite',
  },
  latency: { lastMs: 0, averageMs: 0, samples: 0 },
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_RECORDING_STATE':
      return {
        ...state,
        recording: { ...state.recording, ...action.payload },
      }
    
    case 'SET_TRANSLATION_STATE':
      return {
        ...state,
        translation: { ...state.translation, ...action.payload },
      }
    
    case 'ADD_TRANSCRIPT_ENTRY':
      return {
        ...state,
        transcript: {
          ...state.transcript,
          entries: [...state.transcript.entries, action.payload],
          currentEntry: null,
        },
      }
    
    case 'UPDATE_CURRENT_ENTRY':
      return {
        ...state,
        transcript: {
          ...state.transcript,
          currentEntry: state.transcript.currentEntry
            ? { ...state.transcript.currentEntry, ...action.payload }
            : (
              action.payload
                ? ({
                    id: (action.payload as any).id || 'interim',
                    originalText: (action.payload as any).originalText || '',
                    translatedText: (action.payload as any).translatedText || '',
                    sourceLang: state.translation.sourceLang,
                    targetLang: state.translation.targetLang,
                    timestamp: (action.payload as any).timestamp || Date.now(),
                    confidence: (action.payload as any).confidence || 0.8,
                    isFinal: false,
                    isTranslating: false,
                  } as any)
                : null
            ),
        },
      }

    case 'UPDATE_ENTRY': {
      const { id, patch } = action.payload
      return {
        ...state,
        transcript: {
          ...state.transcript,
          entries: state.transcript.entries.map(e => e.id === id ? { ...e, ...patch } : e),
        },
      }
    }
    
    case 'CLEAR_TRANSCRIPT':
      return {
        ...state,
        transcript: {
          ...state.transcript,
          entries: [],
          currentEntry: null,
          totalDuration: 0,
        },
      }
    
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      }
    
    case 'UPDATE_LATENCY':
      return {
        ...state,
        latency: { ...state.latency, ...action.payload },
      }
    
    case 'RESET_STATE':
      return initialState
    
    default:
      return state
  }
}

interface TranslationContextType {
  state: AppState
  dispatch: React.Dispatch<AppAction>
  supportedLanguages: typeof SUPPORTED_LANGUAGES
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined)

export function TranslationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const value: TranslationContextType = {
    state,
    dispatch,
    supportedLanguages: SUPPORTED_LANGUAGES,
  }

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(TranslationContext)
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider')
  }
  return context
}
