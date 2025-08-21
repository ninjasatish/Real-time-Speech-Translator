'use client'

import { useCallback, useRef, useState } from 'react'
import { AUDIO_CONFIG } from '@/lib/utils/constants'
import { computeRMS, rmsToDb, normalizeDb, smoothLevel } from '@/lib/audio/audioUtils'

interface AudioRecorderOptions {
  onLevel?: (level: number) => void
  onSpeechStart?: () => void
  onSpeechEnd?: () => void
}

export function useAudioRecorder(options: AudioRecorderOptions = {}) {
  const { onLevel } = options

  const [isMicActive, setIsMicActive] = useState(false)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)

  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const highpassRef = useRef<BiquadFilterNode | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const rafRef = useRef<number | null>(null)
  const sampleBufferRef = useRef<Float32Array | null>(null)

  const isSupported = typeof window !== 'undefined' && !!navigator.mediaDevices && !!window.AudioContext

  const stopVisualize = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }

  const cleanup = () => {
    stopVisualize()

    try {
      sourceRef.current?.disconnect()
    } catch {}
    sourceRef.current = null

    try {
      analyserRef.current?.disconnect()
    } catch {}
    analyserRef.current = null

    mediaStreamRef.current?.getTracks().forEach(t => t.stop())
    mediaStreamRef.current = null

    audioContextRef.current?.close().catch(() => {})
    audioContextRef.current = null

    setIsMicActive(false)
  }

  let uiLevel = 0
  let speaking = false
  let lastSpeechMs = 0
  let noiseFloorDb = -70 // adaptive baseline (dBFS)
  const dbWindow: number[] = []
  const DB_WINDOW_SIZE = 200

  const visualize = () => {
    const analyser = analyserRef.current
    if (!analyser) return

    const buffer: Float32Array = (sampleBufferRef.current as Float32Array | null) ?? new Float32Array(Number(analyser.fftSize))
    sampleBufferRef.current = buffer as unknown as any

    // Cast to the loosest acceptable type to satisfy TS across lib.dom versions
    (analyser as any).getFloatTimeDomainData(buffer as unknown as Float32Array)
    const rms = computeRMS(buffer)
    const db = rmsToDb(rms)
    // Maintain sliding window of dB values
    dbWindow.push(db)
    if (dbWindow.length > DB_WINDOW_SIZE) dbWindow.shift()

    // Estimate robust floor as 20th percentile of the window
    const sorted = [...dbWindow].sort((a, b) => a - b)
    const p20 = sorted[Math.max(0, Math.floor(sorted.length * 0.2) - 1)] ?? db

    // Smooth floor and clamp to a reasonable range
    const targetFloor = Math.min(-35, p20) // never above -35 dBFS
    noiseFloorDb = noiseFloorDb * 0.9 + targetFloor * 0.1

    const normalized = normalizeDb(db, noiseFloorDb, noiseFloorDb + 35)
    uiLevel = smoothLevel(uiLevel, normalized, 0.5, 0.06)
    const levelOut = Math.max(0, Math.min(1, Number.isFinite(uiLevel) ? uiLevel : 0))
    onLevel?.(levelOut)

    // Simple VAD: threshold + hang times
    const now = performance.now()
    const speakThreshold = 0.35
    const silenceHoldMs = 350

    if (!speaking && levelOut >= speakThreshold) {
      speaking = true
      lastSpeechMs = now
      options.onSpeechStart?.()
    } else if (speaking) {
      if (levelOut >= speakThreshold) {
        lastSpeechMs = now
      } else if (now - lastSpeechMs > silenceHoldMs) {
        speaking = false
        options.onSpeechEnd?.()
      }
    }

    rafRef.current = requestAnimationFrame(visualize)
  }

  const requestPermission = useCallback(async () => {
    if (!isSupported) throw new Error('Web Audio API not supported')
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    // Immediately stop to only acquire permission
    stream.getTracks().forEach(t => t.stop())
    setHasPermission(true)
    return true
  }, [isSupported])

  const startMic = useCallback(async () => {
    if (!isSupported) throw new Error('Web Audio API not supported')

    // Create / resume audio context
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: AUDIO_CONFIG.sampleRate,
    })
    audioContextRef.current = audioContext
    if (audioContext.state === 'suspended') {
      await audioContext.resume()
    }

    // Get stream
    const stream = await navigator.mediaDevices.getUserMedia({ audio: {
      channelCount: AUDIO_CONFIG.channels,
      noiseSuppression: true,
      echoCancellation: true,
      autoGainControl: true,
    } as MediaTrackConstraints })
    mediaStreamRef.current = stream
    setHasPermission(true)

    // Build nodes
    const source = audioContext.createMediaStreamSource(stream)
    sourceRef.current = source

    const analyser = audioContext.createAnalyser()
    analyser.fftSize = 2048
    analyser.smoothingTimeConstant = 0.3
    analyserRef.current = analyser

    // High-pass to remove low-frequency rumble/DC offset
    const hp = audioContext.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 120
    highpassRef.current = hp

    source.connect(hp)
    hp.connect(analyser)

    setIsMicActive(true)
    visualize()
  }, [isSupported])

  const stopMic = useCallback(() => {
    cleanup()
  }, [])

  return {
    isSupported,
    isMicActive,
    hasPermission,
    startMic,
    stopMic,
    requestPermission,
  }
}
