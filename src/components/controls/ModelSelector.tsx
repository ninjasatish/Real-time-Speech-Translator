'use client'

import React from 'react'
import { useTranslation } from '@/context/TranslationContext'
import Select from '@/components/ui/Select'

export default function ModelSelector() {
  const { state, dispatch } = useTranslation()
  const { settings } = state

  const handleModelChange = (value: string) => {
    dispatch({
      type: 'SET_SETTINGS',
      payload: { translationModel: value as any }
    })
  }

  const modelOptions = [
    { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
    { value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite' },
    { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
    { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
  ]

  const getModelInfo = (model: string) => {
    switch (model) {
      case 'gemini-1.5-flash':
        return { speed: 'Fast', quality: 'Good', cost: 'Low' }
      case 'gemini-2.5-flash-lite':
        return { speed: 'Fastest', quality: 'Good', cost: 'Lowest' }
      case 'gemini-2.5-flash':
        return { speed: 'Fast', quality: 'Better', cost: 'Medium' }
      case 'gemini-2.5-pro':
        return { speed: 'Slower', quality: 'Best', cost: 'Higher' }
      default:
        return { speed: 'Fast', quality: 'Good', cost: 'Low' }
    }
  }

  const currentModelInfo = getModelInfo(settings.translationModel)

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <h3 className="text-sm font-medium text-gray-900 mb-3">Translation Model</h3>
      
      <div className="space-y-3">
        <Select
          value={settings.translationModel}
          onChange={handleModelChange}
          options={modelOptions}
        />
        
        <div className="text-xs text-gray-600 space-y-1">
          <div className="flex justify-between">
            <span>Speed:</span>
            <span className="font-medium">{currentModelInfo.speed}</span>
          </div>
          <div className="flex justify-between">
            <span>Quality:</span>
            <span className="font-medium">{currentModelInfo.quality}</span>
          </div>
          <div className="flex justify-between">
            <span>Cost:</span>
            <span className="font-medium">{currentModelInfo.cost}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
