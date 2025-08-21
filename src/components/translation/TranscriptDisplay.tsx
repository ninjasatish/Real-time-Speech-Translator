'use client'

import React from 'react'
import { useTranslation } from '@/context/TranslationContext'
import { formatTimestamp, calculateConfidence } from '@/lib/utils/helpers'

export default function TranscriptDisplay() {
  const { state } = useTranslation()
  const { entries, currentEntry } = state.transcript
  const { isRecording } = state.recording

  if (entries.length === 0 && !currentEntry) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </div>
          <p className="text-lg font-medium">No transcript yet</p>
          <p className="text-sm">Start recording to see your speech translated in real-time</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 max-h-[78vh] overflow-y-auto">
      {/* Current Entry */}
      {currentEntry && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs text-blue-600 font-medium">
              {isRecording ? 'Listening…' : 'Processing…'}
            </span>
            <span className="text-xs text-gray-500">
              {formatTimestamp(currentEntry.timestamp)}
            </span>
          </div>
          
          <div className="space-y-2">
            <div>
              <p className="text-sm text-gray-600 mb-1">Original:</p>
              <p className="text-gray-900 whitespace-pre-wrap">{currentEntry.originalText}</p>
            </div>
            
            {currentEntry.translatedText && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Translation:</p>
                <p className="text-blue-900 font-medium whitespace-pre-wrap">{currentEntry.translatedText}</p>
              </div>
            )}
            
            {state.settings.showConfidence && (
              <div className="text-xs text-gray-500">
                Confidence: {calculateConfidence(currentEntry.confidence)}
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Previous Entries */}
      {entries.map((entry) => (
        <div key={entry.id} className="p-4 bg-white border border-gray-200 rounded-lg">
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs text-gray-500 font-medium">
              {entry.isFinal ? 'Final' : 'Interim'}
            </span>
            <span className="text-xs text-gray-500">
              {formatTimestamp(entry.timestamp)}
            </span>
          </div>
          
          <div className="space-y-2">
            <div>
              <p className="text-sm text-gray-600 mb-1">Original:</p>
              <p className="text-gray-900">{entry.originalText}</p>
            </div>
            
            {(entry.translatedText || entry.isTranslating) && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Translation:</p>
                <p className="text-gray-900 font-medium whitespace-pre-wrap">
                  {entry.translatedText}
                  {entry.isTranslating && (
                    <span className="ml-2 text-xs text-gray-500">(updating…)</span>
                  )}
                </p>
              </div>
            )}
            
            {state.settings.showConfidence && (
              <div className="text-xs text-gray-500">
                Confidence: {calculateConfidence(entry.confidence)}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
