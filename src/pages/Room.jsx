import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getRoomById } from '../config/rooms.js'
import { useWishes } from '../hooks/useWishes.js'
import BirthdayCake from '../components/BirthdayCake.jsx'
import CountdownTimer from '../components/CountdownTimer.jsx'
import RadioTuner from '../components/RadioTuner.jsx'
import MemoryBoard from '../components/MemoryBoard.jsx'
import RecordWishModal from '../components/RecordWishModal.jsx'
import { isFirebaseConfigured } from '../firebase.js'
import './Room.css'

export default function Room() {
  const { roomId } = useParams()
  const room = getRoomById(roomId)
  const { wishes } = useWishes(roomId)
  const [showModal, setShowModal] = useState(false)

  if (!room) return <Navigate to="/" replace />

  return (
    <div
      className="room-page"
      style={{
        '--room-primary': room.theme.primary,
        '--room-secondary': room.theme.secondary,
        '--room-accent': room.theme.accent,
        '--room-bg': room.theme.bg,
      }}
    >
      <div className="room-page__bg" />

      <header className="room-page__header">
        <Link to="/" className="room-page__back">
          ← Trang chủ
        </Link>
        <div className="room-page__title-wrap">
          <span className="room-page__icon">{room.theme.icon}</span>
          <h1 className="room-page__title">{room.name}</h1>
        </div>
        <p className="room-page__tagline">{room.tagline}</p>
      </header>

      {!isFirebaseConfigured && (
        <p className="room-page__warning">
          ⚠️ Firebase chưa được cấu hình — lời chúc sẽ không được lưu lại. Xem README để thiết lập.
        </p>
      )}

      <main className="room-page__content">
        <section className="room-page__card">
          <BirthdayCake count={wishes.length} />
        </section>

        <section className="room-page__card">
          <CountdownTimer name={room.name} birthday={room.birthday} />
        </section>

        <section className="room-page__card room-page__card--radio">
          <RadioTuner wishes={wishes} />
        </section>

        <button type="button" className="room-page__record-btn" onClick={() => setShowModal(true)}>
          🕯️ Thắp nến &amp; Gửi lời chúc
        </button>

        <section className="room-page__card">
          <MemoryBoard wishes={wishes} />
        </section>
      </main>

      {showModal && <RecordWishModal room={room.id} onClose={() => setShowModal(false)} />}
    </div>
  )
}
