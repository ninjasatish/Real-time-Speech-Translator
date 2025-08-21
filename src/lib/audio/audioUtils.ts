export function computeRMS(samples: Float32Array): number {
  let sumSquares = 0
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i]
    sumSquares += s * s
  }
  const meanSquare = sumSquares / samples.length
  return Math.sqrt(meanSquare)
}

export function normalizeLevel(rms: number, floor = 0.0005, ceiling = 0.1): number {
  // Clamp and normalize between 0..1 for UI
  const clamped = Math.min(Math.max(rms - floor, 0), ceiling)
  return clamped / ceiling
}

// Convert RMS to decibels relative to full scale (dBFS)
export function rmsToDb(rms: number): number {
  const min = 1e-8
  return 20 * Math.log10(Math.max(rms, min))
}

// Normalize decibels into 0..1 where minDb maps to 0 and maxDb maps to 1
export function normalizeDb(db: number, minDb = -80, maxDb = -25): number {
  const clamped = Math.min(Math.max(db, minDb), maxDb)
  return (clamped - minDb) / (maxDb - minDb)
}

// Attack/Release smoothing for UI stability
export function smoothLevel(previous: number, next: number, attack = 0.6, release = 0.08): number {
  if (!Number.isFinite(previous)) return next
  const factor = next > previous ? attack : release
  return previous + (next - previous) * factor
}
