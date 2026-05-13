import { useRef, useEffect } from 'react'

const DH = 16
const DIGIT_EASING = 'cubic-bezier(0.23, 1, 0.32, 1)'

function mkSpan(txt: string): HTMLSpanElement {
  const sp = document.createElement('span')
  sp.style.cssText = `display:block;height:${DH}px;line-height:${DH}px;text-align:center`
  sp.textContent = txt
  return sp
}

function mkSlot() {
  const slot = document.createElement('span')
  slot.style.cssText = `display:inline-block;width:0.58em;height:${DH}px;overflow:hidden;position:relative;text-align:center`
  const col = document.createElement('span')
  col.style.cssText = 'display:block;transform:translateY(0)'
  slot.appendChild(col)
  return { slot, col }
}

function animateDigit(
  col: HTMLElement,
  fromD: string,
  toD: string,
  goingUp: boolean,
  delay: number,
  timers: number[],
) {
  const p = parseInt(fromD)
  const n = parseInt(toD)
  let steps: number
  if (goingUp) {
    steps = p >= n ? p - n : p + 10 - n
  } else {
    steps = n >= p ? n - p : n + 10 - p
  }
  if (steps === 0) steps = 10
  const seq: number[] = []
  for (let s = 0; s <= steps; s++) {
    seq.push(((p + (goingUp ? -s : s)) % 10 + 10) % 10)
  }
  col.textContent = ''
  seq.forEach(d => col.appendChild(mkSpan(String(d))))
  const dist = (seq.length - 1) * DH
  col.style.transition = 'none'
  col.style.transform = 'translateY(0)'
  void col.offsetHeight
  const tid = window.setTimeout(() => {
    col.style.transition = `transform 600ms ${DIGIT_EASING}`
    col.style.transform = `translateY(-${dist}px)`
    const onEnd = () => {
      col.removeEventListener('transitionend', onEnd)
      col.style.transition = 'none'
      while (col.children.length > 1) col.removeChild(col.firstChild!)
      col.style.transform = 'translateY(0)'
    }
    col.addEventListener('transitionend', onEnd, { once: true })
  }, delay)
  timers.push(tid)
}

interface SlotCounterProps {
  value: number
}

export default function SlotCounter({ value }: SlotCounterProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const stateRef = useRef({ credits: value, digits: String(value).split(''), timers: [] as number[] })

  // Initialize slots on mount
  useEffect(() => {
    const ct = containerRef.current
    if (!ct) return
    ct.textContent = ''
    stateRef.current.digits.forEach(d => {
      const { slot, col } = mkSlot()
      col.appendChild(mkSpan(d))
      ct.appendChild(slot)
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Animate when value changes
  useEffect(() => {
    const ct = containerRef.current
    if (!ct) return
    const st = stateRef.current
    if (value === st.credits) return

    st.timers.forEach(t => clearTimeout(t))
    st.timers = []

    const oldDigits = st.digits
    const newDigits = String(value).split('')
    const goingUp = value < st.credits
    const maxLen = Math.max(oldDigits.length, newDigits.length)
    const oldPad = oldDigits.length < maxLen
      ? new Array(maxLen - oldDigits.length).fill('').concat(oldDigits)
      : oldDigits
    const newPad = newDigits.length < maxLen
      ? new Array(maxLen - newDigits.length).fill('').concat(newDigits)
      : newDigits

    // Handle digit count increase
    if (newDigits.length > oldDigits.length) {
      const fromW = ct.offsetWidth
      const addCount = newDigits.length - oldDigits.length
      const firstOld = ct.firstChild
      for (let i = 0; i < addCount; i++) {
        const { slot, col } = mkSlot()
        col.appendChild(mkSpan(newPad[i]))
        ct.insertBefore(slot, firstOld)
      }
      const toW = ct.scrollWidth
      ct.style.width = fromW + 'px'
      void ct.offsetHeight
      ct.style.transition = `width 400ms ${DIGIT_EASING}`
      ct.style.width = toW + 'px'
      const onEnd = () => {
        ct.removeEventListener('transitionend', onEnd)
        ct.style.transition = 'none'
        ct.style.width = 'auto'
      }
      ct.addEventListener('transitionend', onEnd, { once: true })
    }
    // Handle digit count decrease
    else if (newDigits.length < oldDigits.length) {
      const removeCount = oldDigits.length - newDigits.length
      const fromW = ct.offsetWidth
      for (let i = 0; i < removeCount; i++) {
        ct.removeChild(ct.firstChild!)
      }
      const toW = ct.scrollWidth
      ct.style.width = fromW + 'px'
      void ct.offsetHeight
      ct.style.transition = `width 400ms ${DIGIT_EASING}`
      ct.style.width = toW + 'px'
      const onEnd = () => {
        ct.removeEventListener('transitionend', onEnd)
        ct.style.transition = 'none'
        ct.style.width = 'auto'
      }
      ct.addEventListener('transitionend', onEnd, { once: true })
    }

    // Animate each digit
    const slots = Array.from(ct.children) as HTMLElement[]
    const offset = slots.length - maxLen
    for (let i = 0; i < maxLen; i++) {
      const si = i + offset
      if (si < 0 || si >= slots.length) continue
      const col = slots[si].firstChild as HTMLElement
      const oldD = oldPad[i]
      const newD = newPad[i]
      if (oldD === newD || !oldD) continue
      const delay = (maxLen - 1 - i) * 40
      animateDigit(col, oldD, newD, goingUp, delay, st.timers)
    }

    st.credits = value
    st.digits = newDigits
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span
      ref={containerRef}
      style={{
        display: 'inline-flex',
        fontSize: 12,
        fontWeight: 500,
        color: 'var(--rosetta-fg-default)',
        lineHeight: 1,
        height: DH,
        alignItems: 'center',
        fontVariantNumeric: 'tabular-nums',
      }}
    />
  )
}
