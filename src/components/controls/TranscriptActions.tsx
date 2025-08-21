'use client'

import React from 'react'
import { useTranslation } from '@/context/TranslationContext'
import Button from '@/components/ui/Button'
import { Copy, Download, Trash2 } from 'lucide-react'
import { copyToClipboard, downloadTextAsFile } from '@/lib/utils/helpers'

export default function TranscriptActions() {
  const { state, dispatch } = useTranslation()
  const { entries } = state.transcript

  const handleCopyTranscript = async () => {
    if (entries.length === 0) return

    const transcriptText = entries
      .map(entry => {
        const timestamp = new Date(entry.timestamp).toLocaleTimeString()
        return `[${timestamp}] ${entry.originalText}\n→ ${entry.translatedText}\n`
      })
      .join('\n')

    try {
      await copyToClipboard(transcriptText)
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy transcript:', error)
    }
  }

  const handleDownloadTranscript = () => {
    if (entries.length === 0) return

    const transcriptText = entries
      .map(entry => {
        const timestamp = new Date(entry.timestamp).toLocaleTimeString()
        return `[${timestamp}] ${entry.originalText}\n→ ${entry.translatedText}\n`
      })
      .join('\n')

    const filename = `transcript-${new Date().toISOString().split('T')[0]}.txt`
    downloadTextAsFile(transcriptText, filename)
  }

  const handleClearTranscript = () => {
    // If clearing mid-recording, keep the session responsive by resetting transcript
    // without affecting ongoing recognition state.
    dispatch({ type: 'CLEAR_TRANSCRIPT' })
  }

  const hasEntries = entries.length > 0

  return (
    <div className="flex items-center space-x-2">
      <Button
        onClick={handleCopyTranscript}
        disabled={!hasEntries}
        variant="secondary"
        size="sm"
        className="flex items-center space-x-1"
      >
        <Copy className="w-4 h-4" />
        <span>Copy</span>
      </Button>
      
      <Button
        onClick={handleDownloadTranscript}
        disabled={!hasEntries}
        variant="secondary"
        size="sm"
        className="flex items-center space-x-1"
      >
        <Download className="w-4 h-4" />
        <span>Download</span>
      </Button>
      
      <Button
        onClick={handleClearTranscript}
        disabled={!hasEntries}
        variant="danger"
        size="sm"
        className="flex items-center space-x-1"
      >
        <Trash2 className="w-4 h-4" />
        <span>Clear</span>
      </Button>
    </div>
  )
}
