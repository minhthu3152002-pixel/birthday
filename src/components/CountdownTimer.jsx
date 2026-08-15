import { useEffect, useState } from 'react'
import { getBirthdayWindow, getTimeParts } from '../utils/countdown.js'
import './CountdownTimer.css'

const UNITS = [
  { key: 'days', label: 'Ngày' },
  { key: 'hours', label: 'Giờ' },
  { key: 'minutes', label: 'Phút' },
  { key: 'seconds', label: 'Giây' },
]

export default function CountdownTimer({ name, birthday }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const { isToday, target } = getBirthdayWindow(birthday, now)

  if (isToday) {
    return (
      <div className="countdown countdown--celebrate">
        <div className="countdown__confetti" aria-hidden="true">
          🎉 🎈 🎊 🎁 🎂
        </div>
        <h2 className="countdown__celebrate-title">Chúc mừng sinh nhật {name}!</h2>
        <p className="countdown__celebrate-subtitle">Hôm nay là ngày đặc biệt nhất năm 🎂</p>
      </div>
    )
  }

  const parts = getTimeParts(target.getTime() - now.getTime())

  return (
    <div className="countdown">
      <p className="countdown__label">Đếm ngược đến sinh nhật {name}</p>
      <div className="countdown__grid">
        {UNITS.map((unit) => (
          <div key={unit.key} className="countdown__unit">
            <span className="countdown__number">{String(parts[unit.key]).padStart(2, '0')}</span>
            <span className="countdown__unit-label">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
