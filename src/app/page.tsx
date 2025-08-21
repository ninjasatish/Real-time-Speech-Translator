'use client'

import { TranslationProvider } from '@/context/TranslationContext'
import TranslationPanel from '@/components/translation/TranslationPanel'
import Header from '@/components/layout/Header'

export default function Home() {
  return (
    <TranslationProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Speech Translator
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Real-time speech translation for meetings with minimal latency. 
                Speak naturally and get instant translations powered by AI.
              </p>
            </div>
            <TranslationPanel />
          </div>
        </main>
      </div>
    </TranslationProvider>
  )
}
