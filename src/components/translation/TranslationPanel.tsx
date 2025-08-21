'use client'

import React from 'react'
import LanguageSelector from './LanguageSelector'
import TranscriptDisplay from './TranscriptDisplay'
import MicToggle from '@/components/controls/MicToggle'
import SettingsPanel from '@/components/controls/SettingsPanel'
import TranscriptActions from '@/components/controls/TranscriptActions'
import WebSpeechRecognition from '@/components/audio/WebSpeechRecognition'

export default function TranslationPanel() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <WebSpeechRecognition />
      {/* Left Panel - Controls */}
      <div className="lg:col-span-1 space-y-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Language Settings
          </h2>
          <LanguageSelector />
        </div>
        
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recording Controls
          </h2>
          <MicToggle />
        </div>
      </div>
      
      {/* Right Panel - Transcript */}
      <div className="lg:col-span-2 space-y-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Live Transcript
            </h2>
            <TranscriptActions />
          </div>
          <TranscriptDisplay />
        </div>
      </div>
    </div>
  )
}
