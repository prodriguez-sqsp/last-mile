// Particle sphere — borrowed verbatim from `projects/sqsp/reactor-playground`
// for the AllHands demo. Powers Beacon's empty-state orb. The component is
// purely presentational: a worker-driven canvas that responds to pointer +
// streaming events. See ./particleSphereWorker.ts for the animation loop.

import { memo, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react'

interface ParticleSphereProps {
  /** Canvas size in CSS pixels */
  size?: number
  /** Number of particles on the sphere surface */
  particleCount?: number
  /** Base rotation speed in radians per second */
  speed?: number
  /** Particle color — any CSS color value */
  color?: string
  /** Dot radius range [min, max] in CSS pixels */
  dotSize?: [number, number]
  className?: string
  style?: React.CSSProperties
}

function resolveColor(el: HTMLElement, color: string): string {
  const prev = el.style.color
  el.style.color = color
  const resolved = getComputedStyle(el).color
  el.style.color = prev
  return resolved
}

export interface ParticleSphereHandle {
  setMouse(clientX: number, clientY: number): void
  clearMouse(): void
  burst(): void
  startStreaming(): void
  stopStreaming(): void
}

export const ParticleSphere = memo(
  forwardRef<ParticleSphereHandle, ParticleSphereProps>(function ParticleSphere(
    {
      size = 160,
      particleCount = 800,
      speed = 0.15,
      color = '#0E0E0E',
      dotSize = [0.4, 1.6] as [number, number],
      className,
      style,
    }: ParticleSphereProps,
    ref,
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const workerRef = useRef<Worker | null>(null)
    const fallbackRafRef = useRef<number>(0)
    const mouseRef = useRef({ x: 0, y: 0, prevX: 0, prevY: 0, speed: 0, active: false, lastMoveTime: 0 })
    const visibleRef = useRef(true)
    const transferredRef = useRef(false)
    const fallbackBurstRef = useRef({ rotBoost: 0 })
    const fallbackStreamingRef = useRef({ active: false, startTime: 0 })

    const applyMouse = useCallback((clientX: number, clientY: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const m = mouseRef.current
      m.prevX = m.x
      m.prevY = m.y
      m.x = clientX - rect.left
      m.y = clientY - rect.top
      const dx = m.x - m.prevX
      const dy = m.y - m.prevY
      const now = performance.now()
      const elapsed = m.lastMoveTime > 0 ? now - m.lastMoveTime : 16.67
      m.lastMoveTime = now
      m.speed = (Math.sqrt(dx * dx + dy * dy) / elapsed) * 16.67
      m.active = true
      workerRef.current?.postMessage({ type: 'mouse', x: m.x, y: m.y, speed: m.speed, active: true })
    }, [])

    const clearMouse = useCallback(() => {
      mouseRef.current.active = false
      workerRef.current?.postMessage({ type: 'mouse', x: 0, y: 0, speed: 0, active: false })
    }, [])

    const burst = useCallback(() => {
      if (workerRef.current) {
        workerRef.current.postMessage({ type: 'burst' })
      } else {
        fallbackBurstRef.current.rotBoost += 1.8
      }
    }, [])

    const startStreaming = useCallback(() => {
      if (workerRef.current) {
        workerRef.current.postMessage({ type: 'stream-start' })
      } else {
        fallbackStreamingRef.current.active = true
        fallbackStreamingRef.current.startTime = 0
      }
    }, [])

    const stopStreaming = useCallback(() => {
      if (workerRef.current) {
        workerRef.current.postMessage({ type: 'stream-end' })
      } else {
        fallbackStreamingRef.current.active = false
      }
    }, [])

    useImperativeHandle(
      ref,
      () => ({ setMouse: applyMouse, clearMouse, burst, startStreaming, stopStreaming }),
      [applyMouse, clearMouse, burst, startStreaming, stopStreaming],
    )

    const handleMouseMove = useCallback(
      (e: React.MouseEvent<HTMLCanvasElement>) => {
        applyMouse(e.clientX, e.clientY)
      },
      [applyMouse],
    )

    const handleMouseLeave = useCallback(() => {
      clearMouse()
    }, [clearMouse])

    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      const dpr = window.devicePixelRatio || 1
      const fillColor = resolveColor(canvas, color)

      if (typeof canvas.transferControlToOffscreen === 'function') {
        if (transferredRef.current) {
          return () => {
            if (workerRef.current) {
              workerRef.current.postMessage({ type: 'stop' })
              workerRef.current.terminate()
              workerRef.current = null
            }
          }
        }
        transferredRef.current = true

        const offscreen = canvas.transferControlToOffscreen()
        const worker = new Worker(new URL('./particleSphereWorker.ts', import.meta.url), {
          type: 'module',
        })
        workerRef.current = worker

        worker.postMessage(
          {
            type: 'init',
            canvas: offscreen,
            size,
            dpr,
            particleCount,
            speed,
            fillColor,
            dotMin: dotSize[0],
            dotMax: dotSize[1],
          },
          [offscreen],
        )

        return () => {
          // Don't terminate on strict-mode cleanup — the second effect run
          // will take ownership via the guard above.
        }
      }

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      canvas.width = size * dpr
      canvas.height = size * dpr
      ctx.scale(dpr, dpr)

      const S = 8
      const p = new Float32Array(particleCount * S)
      const golden = Math.PI * (3 - Math.sqrt(5))
      for (let i = 0; i < particleCount; i++) {
        const o = i * S
        const y = 1 - (i / (particleCount - 1)) * 2
        p[o] = Math.acos(y)
        p[o + 1] = golden * i
        p[o + 2] = 0.3 + Math.random() * 0.7
        p[o + 3] = 0.02 + Math.random() * 0.06
        p[o + 4] = Math.random() * Math.PI * 2
        p[o + 5] = Math.random() * Math.PI * 2
      }

      const half = size / 2
      const sr = half * 0.8
      const cr = sr * 0.5
      const cs = sr * 2.5
      const DAMP = 0.92
      const MOUSE_DECAY = 0.85
      const orbitalBias = 0.35
      const mouse = mouseRef.current
      let angle = 0
      let last = 0

      const burstState = fallbackBurstRef.current
      const streaming = fallbackStreamingRef.current

      function draw(time: number) {
        const dt = last ? (time - last) / 1000 : 0
        last = time
        const dtFactor = dt * 60
        burstState.rotBoost *= dt > 0 ? Math.pow(0.88, dtFactor) : 0.88
        angle += (speed + burstState.rotBoost) * dt

        let scanlineWavePos = -1
        let scanlineSigSq2 = 1
        const SCANLINE_PEAK = 6
        if (streaming.active) {
          if (streaming.startTime === 0) streaming.startTime = time
          const WAVE_PERIOD = 1.1
          const SIGMA = 0.04
          const elapsed = (time - streaming.startTime) * 0.001
          scanlineWavePos = ((elapsed % WAVE_PERIOD) / WAVE_PERIOD) * Math.PI
          scanlineSigSq2 = 2 * SIGMA * SIGMA
        }

        const dampFactor = dt > 0 ? Math.pow(DAMP, dtFactor) : DAMP
        mouse.speed *= dt > 0 ? Math.pow(MOUSE_DECAY, dtFactor) : MOUSE_DECAY

        ctx!.clearRect(0, 0, size, size)
        ctx!.fillStyle = fillColor

        for (let i = 0; i < particleCount; i++) {
          const o = i * S
          const t = time * 0.001 * p[o + 2]
          const amp = p[o + 3]
          const theta = p[o] + Math.sin(t + p[o + 4]) * amp
          const phi = p[o + 1] + Math.cos(t + p[o + 5]) * amp

          const sinT = Math.sin(theta)
          const px = sinT * Math.cos(phi)
          const py = Math.cos(theta)
          const pz = sinT * Math.sin(phi)

          const delta = orbitalBias * Math.sin(phi + angle)
          const pAngle = angle + delta
          const cosPA = Math.cos(pAngle)
          const sinPA = Math.sin(pAngle)

          const rx = px * cosPA + pz * sinPA
          const rz = -px * sinPA + pz * cosPA
          const bx = half + rx * sr
          const by = half + py * sr

          const ff = rz > 0 ? rz : 0
          const bias = ff * ff * sr * 0.08

          if (scanlineWavePos >= 0) {
            const wDist = p[o] - scanlineWavePos
            const wAmp = SCANLINE_PEAK * Math.exp(-(wDist * wDist) / scanlineSigSq2) * dtFactor
            p[o + 6] += rx * wAmp
            p[o + 7] += py * wAmp
          }

          if (mouse.active && rz > 0) {
            const dx = bx - mouse.x
            const dy = by - mouse.y
            const dSq = dx * dx + dy * dy
            if (dSq < cr * cr && dSq > 0.01) {
              const dist = Math.sqrt(dSq)
              const sf = Math.min(1, mouse.speed * 0.03)
              const f = (1 - dist / cr) * cs * ff * sf * dt * 8
              p[o + 6] += (dx / dist) * f
              p[o + 7] += (dy / dist) * f
            }
          }

          p[o + 6] *= dampFactor
          p[o + 7] *= dampFactor

          const sx = bx + bias + p[o + 6]
          const sy = by - bias + p[o + 7]
          const dn = (rz + 1) * 0.5

          ctx!.globalAlpha = 0.9 + dn * 0.1
          ctx!.beginPath()
          ctx!.arc(sx, sy, dotSize[0] + dn * (dotSize[1] - dotSize[0]), 0, Math.PI * 2)
          ctx!.fill()
        }

        fallbackRafRef.current = requestAnimationFrame(draw)
      }

      fallbackRafRef.current = requestAnimationFrame(draw)
      return () => cancelAnimationFrame(fallbackRafRef.current)
    }, [size, particleCount, speed, color, dotSize])

    useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas) return

      const observer = new IntersectionObserver(
        ([entry]) => {
          const isVisible = entry.isIntersecting
          visibleRef.current = isVisible

          if (workerRef.current) {
            workerRef.current.postMessage({ type: isVisible ? 'resume' : 'pause' })
          } else if (!isVisible) {
            cancelAnimationFrame(fallbackRafRef.current)
            fallbackRafRef.current = 0
          }
        },
        { threshold: 0.01 },
      )

      observer.observe(canvas)
      return () => observer.disconnect()
    }, [])

    return (
      <canvas
        ref={canvasRef}
        className={className}
        style={{ width: size, height: size, display: 'block', ...style }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
    )
  }),
)
