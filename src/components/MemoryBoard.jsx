import { useMemo } from 'react'
import './MemoryBoard.css'

// Tạo góc nghiêng + độ lệch ngẫu nhiên nhưng ổn định cho mỗi ảnh (dựa trên id)
// để board trông tự nhiên mà không "nhảy" mỗi lần re-render.
function pseudoRandom(seed) {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash % 1000) / 1000
}

export default function MemoryBoard({ wishes }) {
  const photos = useMemo(() => wishes.filter((wish) => wish.photoUrl), [wishes])

  return (
    <div className="board">
      <h3 className="board__title">📌 Board kỷ niệm</h3>
      {photos.length === 0 ? (
        <p className="board__empty">Chưa có khoảnh khắc thắp nến nào được ghim ở đây cả.</p>
      ) : (
        <div className="board__cork">
          {photos.map((photo) => {
            const r = pseudoRandom(photo.id)
            const rotate = (r - 0.5) * 16
            return (
              <figure
                key={photo.id}
                className="polaroid"
                style={{ '--rotate': `${rotate}deg` }}
              >
                <img src={photo.photoUrl} alt={`Khoảnh khắc thắp nến của ${photo.name}`} loading="lazy" />
                <figcaption>{photo.name}</figcaption>
              </figure>
            )
          })}
        </div>
      )}
    </div>
  )
}
