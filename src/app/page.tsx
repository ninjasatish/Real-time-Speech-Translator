'use client'

import { TranslationProvider } from '@/context/TranslationContext'
import TranslationPanel from '@/components/translation/TranslationPanel'
import Header from '@/components/layout/Header'
import ModelSelector from '@/components/controls/ModelSelector'

export default function Home() {
  return (
    <TranslationProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Speech Translator
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Real-time speech translation for meetings with minimal latency. 
                Speak naturally and get instant translations powered by AI.
              </p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Main content */}
              <div className="lg:col-span-3">
                <TranslationPanel />
              </div>
              
              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="space-y-4">
                  <ModelSelector />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </TranslationProvider>
  )
}
