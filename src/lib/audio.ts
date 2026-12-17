/**
 * All sounds are synthesized with the Web Audio API — no audio files, nothing copyrighted.
 * To use real assets instead, replace the bodies of `playDoor`, `playTick` and `startAmbient`
 * (and `playStep`) with an <audio> / AudioBufferSourceNode that plays files from /public/audio/.
 * Audio is OFF by default and only starts after a user gesture.
 */
import { useStore } from '../store/useStore'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let ambient: { src: AudioBufferSourceNode; gain: GainNode } | null = null

function ensureCtx(): AudioContext | null {
  if (ctx) return ctx
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.9
  master.connect(ctx.destination)
  return ctx
}

function noiseBuffer(c: AudioContext, seconds: number, brown = true) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) {
    const white = Math.random() * 2 - 1
    if (brown) {
      last = (last + 0.02 * white) / 1.02
      d[i] = last * 3.5
    } else d[i] = white
  }
  return buf
}

const enabled = () => useStore.getState().audioOn

export function startAmbient() {
  if (!enabled()) return
  const c = ensureCtx()
  if (!c || !master || ambient) return
  void c.resume()
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, 6)
  src.loop = true
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 260
  const gain = c.createGain()
  gain.gain.value = 0
  gain.gain.linearRampToValueAtTime(0.11, c.currentTime + 2.5)
  src.connect(lp).connect(gain).connect(master)
  src.start()
  ambient = { src, gain }
}

export function stopAmbient() {
  if (!ctx || !ambient) return
  const a = ambient
  ambient = null
  a.gain.gain.cancelScheduledValues(ctx.currentTime)
  a.gain.gain.setValueAtTime(a.gain.gain.value, ctx.currentTime)
  a.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
  a.src.stop(ctx.currentTime + 0.7)
}

export function playTick(freq = 1650) {
  if (!enabled()) return
  const c = ensureCtx()
  if (!c || !master) return
  void c.resume()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, c.currentTime)
  g.gain.exponentialRampToValueAtTime(0.035, c.currentTime + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.06)
  o.connect(g).connect(master)
  o.start()
  o.stop(c.currentTime + 0.08)
}

export function playDoor() {
  if (!enabled()) return
  const c = ensureCtx()
  if (!c || !master) return
  void c.resume()
  const t = c.currentTime
  // low rumble
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, 3)
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(120, t)
  lp.frequency.linearRampToValueAtTime(420, t + 1.4)
  lp.frequency.linearRampToValueAtTime(90, t + 2.8)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.5)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 2.9)
  src.connect(lp).connect(g).connect(master)
  src.start(t)
  // soft latch click
  const o = c.createOscillator()
  const og = c.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(180, t)
  o.frequency.exponentialRampToValueAtTime(60, t + 0.15)
  og.gain.setValueAtTime(0.12, t)
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
  o.connect(og).connect(master)
  o.start(t)
  o.stop(t + 0.25)
}

let stepBuf: AudioBuffer | null = null
/** A soft footstep on a concrete floor; `strength` 0..1 follows the walking speed. */
export function playStep(strength = 1) {
  if (!enabled()) return
  const c = ensureCtx()
  if (!c || !master) return
  void c.resume()
  stepBuf ??= noiseBuffer(c, 0.25, false)
  const t = c.currentTime
  const src = c.createBufferSource()
  src.buffer = stepBuf
  src.playbackRate.value = 0.85 + Math.random() * 0.3
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = 900 + Math.random() * 400
  bp.Q.value = 0.9
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.05 * strength, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
  src.connect(bp).connect(g).connect(master)
  src.start(t)
  src.stop(t + 0.2)
}

/** Keep the ambient loop in sync with the audio toggle. */
useStore.subscribe((s, prev) => {
  if (s.audioOn === prev.audioOn) return
  if (s.audioOn && (s.phase === 'gallery' || s.phase === 'lobby' || s.phase === 'opening')) startAmbient()
  if (!s.audioOn) stopAmbient()
})
