import { useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'
import './BirthdayCake.css'

const MAX_VISIBLE_CANDLES = 9
const CONFETTI_MILESTONE = 5

export default function BirthdayCake({ count }) {
  const prevCount = useRef(count)

  useEffect(() => {
    if (
      count > prevCount.current &&
      count % CONFETTI_MILESTONE === 0 &&
      count > 0
    ) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#e0a751', '#f7b6c2', '#9ecbe8', '#c9b6f7'],
      })
    }
    prevCount.current = count
  }, [count])

  const visibleCount = Math.min(count, MAX_VISIBLE_CANDLES)
  const extra = count - visibleCount
  const candles = Array.from({ length: Math.max(visibleCount, 1) })

  return (
    <div className="cake-scene">
      <div className="cake-scene__candles">
        {candles.map((_, i) => (
          <div
            key={i}
            className={`candle ${count > 0 ? 'candle--lit' : 'candle--unlit'}`}
            style={{ animationDelay: `${(i % 5) * 0.35}s` }}
          >
            <span className="candle__flame" aria-hidden="true" />
            <span className="candle__stick" />
          </div>
        ))}
      </div>

      {extra > 0 && <div className="cake-scene__extra">+{extra} nến khác đang cháy ✨</div>}

      <svg
        className="cake-svg"
        viewBox="0 0 280 170"
        role="img"
        aria-label={`Bánh kem với ${count} lời chúc`}
      >
        <ellipse cx="140" cy="158" rx="120" ry="10" fill="rgba(74,59,59,0.12)" />
        <rect x="30" y="95" width="220" height="55" rx="14" fill="var(--room-secondary, #ffe0e9)" />
        <rect x="30" y="95" width="220" height="16" rx="8" fill="#ffffff" opacity="0.6" />
        <rect x="55" y="55" width="170" height="48" rx="14" fill="var(--room-primary, #f7b6c2)" />
        <rect x="55" y="55" width="170" height="14" rx="7" fill="#ffffff" opacity="0.55" />
        <rect x="80" y="24" width="120" height="38" rx="14" fill="var(--room-accent, #e88fa3)" />
        <rect x="80" y="24" width="120" height="12" rx="6" fill="#ffffff" opacity="0.5" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={70 + i * 28} cy="95" r="5" fill="#ffffff" opacity="0.75" />
        ))}
      </svg>

      <p className="cake-scene__count">
        {count === 0
          ? 'Chưa có ngọn nến nào được thắp'
          : `${count} lời chúc đã thắp sáng chiếc bánh này 🕯️`}
      </p>
    </div>
  )
}
