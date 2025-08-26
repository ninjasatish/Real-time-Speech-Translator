'use client'

import React from 'react'
import { useTranslation } from '@/context/TranslationContext'
import Toggle from '@/components/ui/Toggle'
import Select from '@/components/ui/Select'

export default function SettingsPanel() {
  const { state, dispatch } = useTranslation()
  const { settings } = state

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    dispatch({
      type: 'SET_SETTINGS',
      payload: { [key]: value }
    })
  }

  const modelOptions = [
    { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash (Fast)' },
    { value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite (Fastest)' },
    { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Balanced)' },
    { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Best Quality)' },
  ]

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Translation Model
        </label>
        <Select
          value={settings.translationModel}
          onChange={(value) => handleSettingChange('translationModel', value)}
          options={modelOptions}
        />
      </div>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Silence commit threshold (ms)</label>
          <input
            type="number"
            className="w-full border rounded px-3 py-2 text-sm"
            value={settings.silenceCommitMs ?? 100}
            min={200}
            max={3000}
            step={50}
            onChange={(e) => handleSettingChange('silenceCommitMs', Number(e.target.value))}
          />
        </div>
        <Toggle
          checked={settings.autoTranslate}
          onChange={(checked) => handleSettingChange('autoTranslate', checked)}
          label="Auto-translate speech"
        />
        
        <Toggle
          checked={settings.showConfidence}
          onChange={(checked) => handleSettingChange('showConfidence', checked)}
          label="Show confidence scores"
        />
        
        <Toggle
          checked={settings.preserveFormatting}
          onChange={(checked) => handleSettingChange('preserveFormatting', checked)}
          label="Preserve text formatting"
        />
        
        <Toggle
          checked={settings.includePunctuation}
          onChange={(checked) => handleSettingChange('includePunctuation', checked)}
          label="Include punctuation"
        />
      </div>
      
      <div className="pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-2">About</h4>
        <div className="text-xs text-gray-500 space-y-1">
          <p>• Auto-translate: Automatically translate speech as you speak</p>
          <p>• Confidence scores: Show accuracy of speech recognition</p>
          <p>• Text formatting: Preserve line breaks and spacing</p>
          <p>• Punctuation: Add punctuation marks to transcript</p>
          <p>• Powered by Google Gemini for high-quality translations</p>
        </div>
      </div>
    </div>
  )
}
