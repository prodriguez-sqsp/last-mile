/**
 * Web Worker for ParticleSphere — owns the animation loop and all particle state.
 * Communicates with the main thread via postMessage for config and mouse events.
 *
 * Particle data is stored in flat Float32Arrays for cache-friendly iteration.
 *
 * Borrowed from reactor-playground per the AllHands demo brief — same component
 * powers Beacon's empty-state orb in this prototype.
 */

const STRIDE = 8
const THETA = 0
const PHI = 1
const WANDER_SPEED = 2
const WANDER_AMP = 3
const PHASE_A = 4
const PHASE_B = 5
const DISPLACE_X = 6
const DISPLACE_Y = 7

let canvas: OffscreenCanvas | null = null
let ctx: OffscreenCanvasRenderingContext2D | null = null
let particles: Float32Array | null = null

let size = 200
let dpr = 1
let particleCount = 800
let speed = 0.15
let fillColor = 'rgb(128, 128, 128)'
let dotMin = 0.4
let dotMax = 1.6

let globalAngle = 0
let lastTime = 0
let rafId = 0
let burstRotBoost = 0
let streamingActive = false
let streamingStartTime = 0

let mouseX = 0
let mouseY = 0
let mouseSpeed = 0
let mouseActive = false

let half = 0
let sphereRadius = 0
let cursorRadius = 0
let cursorStrength = 0
const DAMPENING = 0.92
const MOUSE_DECAY = 0.85
const ORBITAL_BIAS = 0.35

function initParticles(count: number): Float32Array {
  const golden = Math.PI * (3 - Math.sqrt(5))
  const data = new Float32Array(count * STRIDE)
  for (let i = 0; i < count; i++) {
    const offset = i * STRIDE
    const y = 1 - (i / (count - 1)) * 2
    data[offset + THETA] = Math.acos(y)
    data[offset + PHI] = golden * i
    data[offset + WANDER_SPEED] = 0.3 + Math.random() * 0.7
    data[offset + WANDER_AMP] = 0.02 + Math.random() * 0.06
    data[offset + PHASE_A] = Math.random() * Math.PI * 2
    data[offset + PHASE_B] = Math.random() * Math.PI * 2
    data[offset + DISPLACE_X] = 0
    data[offset + DISPLACE_Y] = 0
  }
  return data
}

function recalcDerived() {
  half = size / 2
  sphereRadius = half * 0.8
  cursorRadius = sphereRadius * 0.5
  cursorStrength = sphereRadius * 2.5
}

function draw(time: number) {
  if (!ctx || !particles) {
    rafId = requestAnimationFrame(draw)
    return
  }

  const dt = lastTime ? (time - lastTime) / 1000 : 0
  lastTime = time
  globalAngle += speed * dt

  const dtFactor = dt * 60
  const dampFactor = dt > 0 ? Math.pow(DAMPENING, dtFactor) : DAMPENING
  mouseSpeed *= dt > 0 ? Math.pow(MOUSE_DECAY, dtFactor) : MOUSE_DECAY
  burstRotBoost *= dt > 0 ? Math.pow(0.88, dtFactor) : 0.88
  globalAngle += burstRotBoost * dt

  let scanlineWavePos = -1
  let scanlineSigSq2 = 1
  const SCANLINE_PEAK = 6
  if (streamingActive) {
    if (streamingStartTime === 0) streamingStartTime = time
    const WAVE_PERIOD = 1.1
    const SIGMA = 0.04
    const elapsed = (time - streamingStartTime) * 0.001
    scanlineWavePos = ((elapsed % WAVE_PERIOD) / WAVE_PERIOD) * Math.PI
    scanlineSigSq2 = 2 * SIGMA * SIGMA
  }

  ctx.clearRect(0, 0, size * dpr, size * dpr)
  ctx.fillStyle = fillColor

  for (let i = 0; i < particleCount; i++) {
    const o = i * STRIDE

    const t = time * 0.001 * particles[o + WANDER_SPEED]
    const amp = particles[o + WANDER_AMP]
    const theta = particles[o + THETA] + Math.sin(t + particles[o + PHASE_A]) * amp
    const phi = particles[o + PHI] + Math.cos(t + particles[o + PHASE_B]) * amp

    const sinTheta = Math.sin(theta)
    const px = sinTheta * Math.cos(phi)
    const py = Math.cos(theta)
    const pz = sinTheta * Math.sin(phi)

    const delta = ORBITAL_BIAS * Math.sin(phi + globalAngle)
    const pAngle = globalAngle + delta
    const cosPA = Math.cos(pAngle)
    const sinPA = Math.sin(pAngle)

    const rx = px * cosPA + pz * sinPA
    const rz = -px * sinPA + pz * cosPA

    const baseX = half + rx * sphereRadius
    const baseY = half + py * sphereRadius

    const frontFactor = rz > 0 ? rz : 0
    const biasStrength = frontFactor * frontFactor * sphereRadius * 0.08

    if (scanlineWavePos >= 0) {
      const wDist = particles[o + THETA] - scanlineWavePos
      const wAmp = SCANLINE_PEAK * Math.exp(-(wDist * wDist) / scanlineSigSq2) * dtFactor
      particles[o + DISPLACE_X] += rx * wAmp
      particles[o + DISPLACE_Y] += py * wAmp
    }

    if (mouseActive && rz > 0) {
      const dx = baseX - mouseX
      const dy = baseY - mouseY
      const distSq = dx * dx + dy * dy
      if (distSq < cursorRadius * cursorRadius && distSq > 0.01) {
        const dist = Math.sqrt(distSq)
        const speedFactor = mouseSpeed * 0.03
        const sf = speedFactor > 1 ? 1 : speedFactor
        const force = (1 - dist / cursorRadius) * cursorStrength * frontFactor * sf
        const f = force * dt * 8
        particles[o + DISPLACE_X] += (dx / dist) * f
        particles[o + DISPLACE_Y] += (dy / dist) * f
      }
    }

    particles[o + DISPLACE_X] *= dampFactor
    particles[o + DISPLACE_Y] *= dampFactor

    const screenX = baseX + biasStrength + particles[o + DISPLACE_X]
    const screenY = baseY - biasStrength + particles[o + DISPLACE_Y]

    const depthNorm = (rz + 1) * 0.5
    const r = dotMin + depthNorm * (dotMax - dotMin)

    ctx.globalAlpha = 0.9 + depthNorm * 0.1
    ctx.beginPath()
    ctx.arc(screenX * dpr, screenY * dpr, r * dpr, 0, Math.PI * 2)
    ctx.fill()
  }

  rafId = requestAnimationFrame(draw)
}

self.onmessage = (e: MessageEvent) => {
  const { type } = e.data

  if (type === 'init') {
    canvas = e.data.canvas as OffscreenCanvas
    ctx = canvas.getContext('2d')
    size = e.data.size
    dpr = e.data.dpr
    particleCount = e.data.particleCount
    speed = e.data.speed
    fillColor = e.data.fillColor
    dotMin = e.data.dotMin
    dotMax = e.data.dotMax

    canvas.width = size * dpr
    canvas.height = size * dpr

    recalcDerived()
    particles = initParticles(particleCount)

    lastTime = 0
    globalAngle = 0
    rafId = requestAnimationFrame(draw)
  }

  if (type === 'mouse') {
    mouseX = e.data.x
    mouseY = e.data.y
    mouseSpeed = e.data.speed
    mouseActive = e.data.active
  }

  if (type === 'burst') {
    burstRotBoost += 1.8
    if (particles) {
      for (let i = 0; i < particleCount; i++) {
        const o = i * STRIDE
        const a = Math.random() * Math.PI * 2
        const r = (0.4 + Math.random() * 0.6) * 52
        particles[o + DISPLACE_X] += Math.cos(a) * r
        particles[o + DISPLACE_Y] += Math.sin(a) * r
      }
    }
  }

  if (type === 'pause') {
    cancelAnimationFrame(rafId)
    rafId = 0
  }

  if (type === 'resume') {
    if (!rafId) {
      lastTime = 0
      rafId = requestAnimationFrame(draw)
    }
  }

  if (type === 'stream-start') {
    streamingActive = true
    streamingStartTime = 0
  }
  if (type === 'stream-end') streamingActive = false

  if (type === 'stop') {
    cancelAnimationFrame(rafId)
  }
}

export {}
