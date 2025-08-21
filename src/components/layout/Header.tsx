'use client'

import { useState } from 'react'
import { Mic, Settings } from 'lucide-react'
import { useTranslation } from '@/context/TranslationContext'
import Modal from '@/components/ui/Modal'
import SettingsPanel from '@/components/controls/SettingsPanel'

export default function Header() {
  const { state } = useTranslation()
  const { isRecording } = state.recording
  const [open, setOpen] = useState(false)

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${isRecording ? 'bg-red-100' : 'bg-primary-100'}`}>
              <Mic className={`w-6 h-6 ${isRecording ? 'text-red-600' : 'text-primary-600'}`} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Speech Translator</h1>
              <p className="text-sm text-gray-500">
                {isRecording ? 'Recording...' : 'Ready to translate'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-xs text-gray-500 hidden sm:block">
              <span>Latency: </span>
              <span className="font-medium">{state.latency.lastMs}ms</span>
              <span className="mx-1">/</span>
              <span className="text-gray-600">avg {state.latency.averageMs}ms</span>
            </div>
            <button
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
              onClick={() => setOpen(true)}
              aria-label="Open settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Settings" size="lg">
        <SettingsPanel />
      </Modal>
    </header>
  )
}
