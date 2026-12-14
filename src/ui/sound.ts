// Synthesised sounds (Web Audio): no audio files to download or license.
let ctx: AudioContext | null = null
const audio = () => {
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume() // browsers start audio suspended until a user gesture
  return ctx
}

export function keySound(style: 'click' | 'soft', ok: boolean, volume: number) {
  const ac = audio()
  const t = ac.currentTime
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = ok ? (style === 'click' ? 'square' : 'sine') : 'sawtooth'
  osc.frequency.value = ok ? (style === 'click' ? 1800 + Math.random() * 300 : 520 + Math.random() * 60) : 140
  const peak = (style === 'click' ? 0.05 : 0.12) * volume
  gain.gain.setValueAtTime(peak, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + (ok ? 0.04 : 0.09))
  osc.connect(gain).connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.1)
}

let ambient: { src: AudioBufferSourceNode; gain: GainNode } | null = null

export function setAmbient(kind: 'off' | 'brown' | 'rain', volume: number) {
  ambient?.src.stop()
  ambient = null
  if (kind === 'off') return
  const ac = audio()
  const buf = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate)
  const data = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1
    // brown noise = integrated white noise; "rain" keeps more of the high end
    last = kind === 'brown' ? (last + 0.02 * white) / 1.02 : 0.6 * last + 0.4 * white
    data[i] = last * (kind === 'brown' ? 3.5 : 0.6)
  }
  const src = ac.createBufferSource()
  src.buffer = buf
  src.loop = true
  const filter = ac.createBiquadFilter()
  filter.type = kind === 'brown' ? 'lowpass' : 'bandpass'
  filter.frequency.value = kind === 'brown' ? 800 : 2500
  const gain = ac.createGain()
  gain.gain.value = 0.25 * volume
  src.connect(filter).connect(gain).connect(ac.destination)
  src.start()
  ambient = { src, gain }
}
