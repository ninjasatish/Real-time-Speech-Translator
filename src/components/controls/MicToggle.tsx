'use client'

import React, { useEffect, useState } from 'react'
import { useTranslation } from '@/context/TranslationContext'
import Button from '@/components/ui/Button'
import ProgressBar from '@/components/ui/ProgressBar'
import { Mic, MicOff, Square } from 'lucide-react'
import { useAudioRecorder } from '@/hooks/useAudioRecorder'

export default function MicToggle() {
  const { state, dispatch } = useTranslation()
  const { isRecording, audioLevel, hasPermission, error } = state.recording

  // Avoid SSR/CSR hydration mismatches by rendering a stable placeholder until mounted
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const { startMic, stopMic, requestPermission, isSupported } = useAudioRecorder({
    onLevel: (level) => {
      dispatch({ type: 'SET_RECORDING_STATE', payload: { audioLevel: level } })
    },
    onSpeechStart: () => {
      dispatch({ type: 'SET_RECORDING_STATE', payload: { isSpeaking: true } })
    },
    onSpeechEnd: () => {
      dispatch({ type: 'SET_RECORDING_STATE', payload: { isSpeaking: false } })
    },
  })

  useEffect(() => {
    if (isRecording) {
      startMic()
        .then(() => {
          dispatch({ type: 'SET_RECORDING_STATE', payload: { hasPermission: true, error: null } })
        })
        .catch((err) => {
          dispatch({ type: 'SET_RECORDING_STATE', payload: { isRecording: false, error: err?.message || 'Failed to start microphone' } })
        })
      return () => {
        stopMic()
      }
    } else {
      stopMic()
    }
  }, [isRecording])

  if (!mounted) {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full" />
          <p className="text-sm text-gray-600">Loading microphone status...</p>
        </div>
      </div>
    )
  }

  const handleToggleRecording = () => {
    if (!isSupported) {
      dispatch({ type: 'SET_RECORDING_STATE', payload: { error: 'Web Audio API not supported in this browser.' } })
      return
    }
    dispatch({
      type: 'SET_RECORDING_STATE',
      payload: { isRecording: !isRecording },
    })
  }

  const handleRequestPermission = async () => {
    try {
      await requestPermission()
      dispatch({ type: 'SET_RECORDING_STATE', payload: { hasPermission: true, error: null } })
    } catch (err: any) {
      dispatch({ type: 'SET_RECORDING_STATE', payload: { hasPermission: false, error: err?.message || 'Microphone permission denied' } })
    }
  }

  if (hasPermission === false || !hasPermission) {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <MicOff className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-sm text-gray-600 mb-4">
            {isSupported ? 'Microphone access is required to use the speech translator' : 'This browser does not support required audio APIs.'}
          </p>
          {isSupported && (
            <Button onClick={handleRequestPermission} variant="primary">
              Grant Microphone Permission
            </Button>
          )}
        </div>
        {error && (
          <p className="text-sm text-red-600 text-center">{error}</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <button
          onClick={handleToggleRecording}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg'
              : 'bg-primary-600 hover:bg-primary-700 text-white shadow-lg'
          }`}
        >
          {isRecording ? (
            <Square className="w-8 h-8" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
        </button>
        
        <p className="mt-3 text-sm font-medium text-gray-700">
          {isRecording ? 'Stop Recording' : 'Start Recording'}
        </p>
      </div>
      
      {/* Audio Level Meter */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Audio Level</span>
          <span className="text-sm font-medium text-gray-900" aria-live="polite">
            {Math.round((audioLevel || 0) * 100)}%
          </span>
        </div>
        <ProgressBar
          value={audioLevel || 0}
          max={1}
          color={isRecording ? 'success' : 'primary'}
        />
      </div>
      
      {/* Recording Status */}
      {isRecording && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${state.recording.isSpeaking ? 'bg-green-600 animate-pulse' : 'bg-gray-300'}`}></div>
            <span className="text-sm font-medium text-gray-800">
              {state.recording.isSpeaking ? 'Speaking detected' : 'Listening...'}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
