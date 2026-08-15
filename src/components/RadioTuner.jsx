import { useEffect, useRef, useState } from 'react'
import './RadioTuner.css'

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function RadioTuner({ wishes }) {
  const [index, setIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState({ current: 0, duration: 0 })
  const audioRef = useRef(null)

  const hasWishes = wishes.length > 0
  const current = hasWishes ? wishes[Math.min(index, wishes.length - 1)] : null

  useEffect(() => {
    if (index >= wishes.length) {
      setIndex(0)
    }
  }, [wishes.length, index])

  useEffect(() => {
    setIsPlaying(false)
    setProgress({ current: 0, duration: 0 })
  }, [current?.id])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return undefined

    const onTime = () => setProgress({ current: audio.currentTime, duration: audio.duration || 0 })
    const onEnd = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onTime)
    audio.addEventListener('ended', onEnd)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onTime)
      audio.removeEventListener('ended', onEnd)
    }
  }, [current?.id])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      audio.play()
      setIsPlaying(true)
    }
  }

  const goTo = (delta) => {
    if (!hasWishes) return
    setIndex((prev) => (prev + delta + wishes.length) % wishes.length)
  }

  const dialRotation = hasWishes ? (index / Math.max(wishes.length, 1)) * 300 - 150 : -150
  const percent = progress.duration ? (progress.current / progress.duration) * 100 : 0

  return (
    <div className="radio">
      <div className="radio__top">
        <div className="radio__grille">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="radio__dial-wrap">
          <div className="radio__dial" style={{ transform: `rotate(${dialRotation}deg)` }}>
            <span className="radio__dial-notch" />
          </div>
        </div>
      </div>

      <div className="radio__screen">
        {hasWishes ? (
          <>
            <p className="radio__channel">Kênh {index + 1}/{wishes.length}</p>
            <p className="radio__name">💌 {current.name}</p>
            <div className="radio__progress">
              <div className="radio__progress-fill" style={{ width: `${percent}%` }} />
            </div>
            <p className="radio__time">
              {formatTime(progress.current)} / {formatTime(progress.duration)}
            </p>
            <audio ref={audioRef} src={current.audioUrl} preload="metadata" />
          </>
        ) : (
          <div className="radio__empty">
            <p className="radio__empty-title">📡 Chưa có tín hiệu...</p>
            <p className="radio__empty-subtitle">Hãy là người đầu tiên gửi lời chúc!</p>
          </div>
        )}
      </div>

      <div className="radio__controls">
        <button type="button" onClick={() => goTo(-1)} disabled={!hasWishes} aria-label="Kênh trước">
          ⏮
        </button>
        <button
          type="button"
          className="radio__play"
          onClick={togglePlay}
          disabled={!hasWishes}
          aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <button type="button" onClick={() => goTo(1)} disabled={!hasWishes} aria-label="Kênh sau">
          ⏭
        </button>
      </div>
    </div>
  )
}
