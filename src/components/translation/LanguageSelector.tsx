'use client'

import React from 'react'
import { useTranslation } from '@/context/TranslationContext'
import Select from '@/components/ui/Select'
import { getLanguageName } from '@/lib/utils/helpers'

export default function LanguageSelector() {
  const { state, dispatch, supportedLanguages } = useTranslation()
  const { sourceLang, targetLang } = state.translation

  const languageOptions = supportedLanguages.map(lang => ({
    value: lang.code,
    label: `${lang.name} (${lang.nativeName})`,
  }))

  const handleSourceLanguageChange = (newSourceLang: string) => {
    dispatch({
      type: 'SET_TRANSLATION_STATE',
      payload: { sourceLang: newSourceLang }
    })
  }

  const handleTargetLanguageChange = (newTargetLang: string) => {
    dispatch({
      type: 'SET_TRANSLATION_STATE',
      payload: { targetLang: newTargetLang }
    })
  }

  const swapLanguages = () => {
    dispatch({
      type: 'SET_TRANSLATION_STATE',
      payload: { 
        sourceLang: targetLang,
        targetLang: sourceLang
      }
    })
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Source Language
        </label>
        <Select
          value={sourceLang}
          onChange={handleSourceLanguageChange}
          options={languageOptions}
          placeholder="Select source language"
        />
      </div>
      
      <div className="flex justify-center">
        <button
          onClick={swapLanguages}
          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          title="Swap languages"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
          </svg>
        </button>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Target Language
        </label>
        <Select
          value={targetLang}
          onChange={handleTargetLanguageChange}
          options={languageOptions}
          placeholder="Select target language"
        />
      </div>
      
      <div className="text-sm text-gray-500">
        <p>
          <strong>From:</strong> {getLanguageName(sourceLang, supportedLanguages)}
        </p>
        <p>
          <strong>To:</strong> {getLanguageName(targetLang, supportedLanguages)}
        </p>
      </div>
    </div>
  )
}
