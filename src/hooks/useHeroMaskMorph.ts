import { useRef, useEffect, useCallback } from 'react'

/**
 * Drives a continuously morphing clip-path polygon on a DOM element.
 * Uses 3D rotation matrix projected to 2D clip-path coordinates.
 * Symmetric polygon: opposite corners mirror each other.
 * Time-driven with layered sine waves on rotation angles for organic looping.
 */

const G = 100
const HALF = G / 2
const SPAN = 38 // polygon extent from center — keeps shape inside element bounds

const topLeft = [-SPAN, -SPAN, -SPAN]
const topRight = [SPAN, -SPAN, -SPAN]

function dot(a: number[], b: number[]): number {
  let sum = 0
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i]
  return sum
}

function buildMatrix(rotX: number, rotY: number, rotZ: number) {
  const cx = Math.cos(rotX), sx = Math.sin(rotX)
  const cy = Math.cos(rotY), sy = Math.sin(rotY)
  const cz = Math.cos(rotZ), sz = Math.sin(rotZ)
  return {
    row0: [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz],
    row1: [cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz],
  }
}

export function useHeroMaskMorph() {
  const ref = useRef<HTMLDivElement>(null)
  const raf = useRef<number>(0)

  const update = useCallback((t: number) => {
    const el = ref.current
    if (!el) { raf.current = requestAnimationFrame(update); return }

    const s = t / 1000

    // Layered sine waves on each rotation axis — irrational frequency ratios
    const rotX = 0.12 * Math.sin(s * 0.53) + 0.07 * Math.sin(s * 0.89 + 1.3)
    const rotY = 0.14 * Math.sin(s * 0.41 + 0.7) + 0.08 * Math.sin(s * 0.73 + 2.1)
    const rotZ = 0.10 * Math.sin(s * 0.61 + 1.9) + 0.06 * Math.sin(s * 1.03 + 0.4)

    const { row0, row1 } = buildMatrix(rotX, rotY, rotZ)

    const tlX = dot(row0, topLeft) + HALF
    const tlY = dot(row1, topLeft) + HALF
    const trX = dot(row0, topRight) + HALF
    const trY = dot(row1, topRight) + HALF
    const brX = G - tlX
    const brY = G - tlY
    const blX = G - trX
    const blY = G - trY

    el.style.clipPath = `polygon(${tlX.toFixed(4)}% ${tlY.toFixed(4)}%, ${trX.toFixed(4)}% ${trY.toFixed(4)}%, ${brX.toFixed(4)}% ${brY.toFixed(4)}%, ${blX.toFixed(4)}% ${blY.toFixed(4)}%)`
    raf.current = requestAnimationFrame(update)
  }, [])

  useEffect(() => {
    raf.current = requestAnimationFrame(update)
    return () => cancelAnimationFrame(raf.current)
  }, [update])

  return ref
}
