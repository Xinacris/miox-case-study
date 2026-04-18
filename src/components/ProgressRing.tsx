import { useEffect, useRef } from 'react'
import { useClaimStore } from '@/store/claimStore'

interface ProgressRingProps {
  done: number
  total: number
  size?: number
}

export function ProgressRing({ done, total, size = 140 }: ProgressRingProps) {
  const darkMode = useClaimStore((s) => s.darkMode)
  const strokeWidth = 8
  const r = size / 2 - strokeWidth
  const circumference = 2 * Math.PI * r
  const frac = total > 0 ? done / total : 0
  const arcRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const arc = arcRef.current
    if (!arc) return
    arc.style.strokeDashoffset = String(circumference)
    const target = circumference * (1 - frac)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        arc.style.transition = 'stroke-dashoffset 0.85s cubic-bezier(0.4,0,0.2,1)'
        arc.style.strokeDashoffset = String(target)
      })
    })
  }, [done, total, circumference, frac])

  const cx = size / 2
  const cy = size / 2
  const trackColor = darkMode ? '#334155' : '#e2e8f0'
  const arcColor = darkMode ? '#818cf8' : '#6366f1'
  const textColor = darkMode ? '#f1f5f9' : '#0f172a'

  return (
    <svg width={size} height={size} style={{ display: 'block', flexShrink: 0 }}>
      <circle cx={cx} cy={cy} r={r} stroke={trackColor} strokeWidth={strokeWidth} fill="none" />
      <circle
        ref={arcRef}
        cx={cx} cy={cy} r={r}
        stroke={arcColor}
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - frac)}
        strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ willChange: 'stroke-dashoffset' }}
      />
      <text x={cx} y={cy - 5} textAnchor="middle"
        fontSize={size <= 115 ? 22 : 26} fontWeight={700} fill={textColor}
        fontFamily="Inter, system-ui, sans-serif" dominantBaseline="middle">
        {done}/{total}
      </text>
      <text x={cx} y={cy + (size <= 115 ? 15 : 18)} textAnchor="middle"
        fontSize={9} fill="#94a3b8"
        fontFamily="'JetBrains Mono', ui-monospace, monospace" letterSpacing={0.8}>
        STEPS DONE
      </text>
    </svg>
  )
}
