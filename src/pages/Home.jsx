import { Link } from 'react-router-dom'
import { rooms } from '../config/rooms.js'
import './Home.css'

export default function Home() {
  return (
    <div className="home">
      <div className="home__glow" aria-hidden="true" />
      <header className="home__header">
        <p className="home__eyebrow">📻 Radio Lời Chúc Sinh Nhật</p>
        <h1 className="home__title">Chọn một cánh cửa, gửi một lời chúc</h1>
        <p className="home__subtitle">
          Ba căn phòng nhỏ, ba người bạn thân thương. Ghé vào, thắp một ngọn nến,
          và để lại giọng nói của bạn cho họ nghe mãi về sau.
        </p>
      </header>

      <div className="home__rooms">
        {rooms.map((room) => (
          <Link
            key={room.id}
            to={`/room/${room.id}`}
            className="room-card"
            style={{
              '--room-primary': room.theme.primary,
              '--room-secondary': room.theme.secondary,
              '--room-accent': room.theme.accent,
              '--room-bg': room.theme.bg,
            }}
          >
            <div className="room-card__icon">{room.theme.icon}</div>
            <h2 className="room-card__name">{room.name}</h2>
            <p className="room-card__tagline">{room.tagline}</p>
            <span className="room-card__cta">Vào phòng →</span>
          </Link>
        ))}
      </div>

      <footer className="home__footer">
        <p>Made with 🎂 cho những người bạn thân nhất</p>
      </footer>
    </div>
  )
}
