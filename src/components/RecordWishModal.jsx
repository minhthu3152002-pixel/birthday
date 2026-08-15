import { useState } from 'react'
import CandleLighter from './CandleLighter.jsx'
import { MAX_RECORD_SECONDS, useAudioRecorder } from '../hooks/useAudioRecorder.js'
import { submitWish } from '../utils/upload.js'
import { isFirebaseConfigured } from '../firebase.js'
import './RecordWishModal.css'

const STEPS = ['name', 'candle', 'record', 'preview']

export default function RecordWishModal({ room, onClose }) {
  const [step, setStep] = useState('name')
  const [name, setName] = useState('')
  const [photoDataUrl, setPhotoDataUrl] = useState(null)
  const [sendState, setSendState] = useState('idle') // idle | sending | done | error
  const recorder = useAudioRecorder()

  const stepIndex = STEPS.indexOf(step)

  const handleNameSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setStep('candle')
  }

  const handleCandleComplete = (photo) => {
    setPhotoDataUrl(photo)
    setStep('record')
  }

  const handleSend = async () => {
    if (!recorder.audioBlob) return
    if (!isFirebaseConfigured) {
      setSendState('error')
      return
    }
    setSendState('sending')
    try {
      await submitWish({ room, name, audioBlob: recorder.audioBlob, photoDataUrl })
      setSendState('done')
    } catch (err) {
      console.error('[RecordWishModal] gửi lời chúc thất bại:', err)
      setSendState('error')
    }
  }

  return (
    <div className="wish-modal__backdrop" role="dialog" aria-modal="true">
      <div className="wish-modal">
        <button type="button" className="wish-modal__close" onClick={onClose} aria-label="Đóng">
          ✕
        </button>

        {step !== 'name' && sendState !== 'done' && (
          <div className="wish-modal__steps">
            {STEPS.map((s, i) => (
              <span key={s} className={`wish-modal__dot ${i <= stepIndex ? 'is-active' : ''}`} />
            ))}
          </div>
        )}

        {step === 'name' && (
          <form className="wish-modal__form" onSubmit={handleNameSubmit}>
            <h3>Bạn tên là gì?</h3>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên của bạn"
              maxLength={60}
              autoFocus
            />
            <button type="submit" className="wish-modal__btn" disabled={!name.trim()}>
              Tiếp tục →
            </button>
          </form>
        )}

        {step === 'candle' && (
          <div className="wish-modal__section">
            <h3>Thắp một ngọn nến 🕯️</h3>
            <CandleLighter onComplete={handleCandleComplete} />
          </div>
        )}

        {step === 'record' && (
          <div className="wish-modal__section">
            <h3>Ghi âm lời chúc cho bạn ấy</h3>
            {photoDataUrl && (
              <img className="wish-modal__preview-photo" src={photoDataUrl} alt="Khoảnh khắc vừa thắp nến" />
            )}

            {recorder.status === 'idle' && (
              <>
                <p className="wish-modal__hint">Tối đa {MAX_RECORD_SECONDS} giây. Hãy nói điều gì đó thật ấm áp!</p>
                <button type="button" className="wish-modal__btn wish-modal__btn--record" onClick={recorder.start}>
                  🎙️ Bắt đầu ghi âm
                </button>
              </>
            )}

            {recorder.status === 'recording' && (
              <div className="wish-modal__recording">
                <span className="wish-modal__rec-dot" />
                <p>Đang ghi âm... {recorder.seconds}s / {MAX_RECORD_SECONDS}s</p>
                <button type="button" className="wish-modal__btn" onClick={recorder.stop}>
                  ⏹ Dừng lại
                </button>
              </div>
            )}

            {recorder.status === 'stopped' && (
              <div className="wish-modal__stopped">
                <audio controls src={recorder.audioUrl} />
                <div className="wish-modal__row">
                  <button type="button" className="wish-modal__btn wish-modal__btn--ghost" onClick={recorder.reset}>
                    Ghi lại
                  </button>
                  <button type="button" className="wish-modal__btn" onClick={() => setStep('preview')}>
                    Tiếp tục →
                  </button>
                </div>
              </div>
            )}

            {recorder.status === 'denied' && (
              <p className="wish-modal__error">
                Không thể truy cập micro. Vui lòng cho phép quyền micro trong trình duyệt rồi thử lại.
              </p>
            )}
          </div>
        )}

        {step === 'preview' && sendState !== 'done' && (
          <div className="wish-modal__section">
            <h3>Nghe lại trước khi gửi</h3>
            <p className="wish-modal__hint">Gửi lời chúc từ: <strong>{name}</strong></p>
            <audio controls src={recorder.audioUrl} />

            {!isFirebaseConfigured && (
              <p className="wish-modal__error">
                Firebase chưa được cấu hình nên chưa thể lưu lời chúc. Xem file .env.example để thiết lập.
              </p>
            )}

            {sendState === 'error' && isFirebaseConfigured && (
              <p className="wish-modal__error">Có lỗi khi gửi lời chúc, vui lòng thử lại.</p>
            )}

            <div className="wish-modal__row">
              <button type="button" className="wish-modal__btn wish-modal__btn--ghost" onClick={() => setStep('record')}>
                ← Ghi lại
              </button>
              <button
                type="button"
                className="wish-modal__btn"
                onClick={handleSend}
                disabled={sendState === 'sending'}
              >
                {sendState === 'sending' ? 'Đang gửi...' : 'Gửi lời chúc 🎂'}
              </button>
            </div>
          </div>
        )}

        {sendState === 'done' && (
          <div className="wish-modal__done">
            <span className="wish-modal__done-icon">💌</span>
            <h3>Đã gửi lời chúc!</h3>
            <p>Cảm ơn {name} đã ghé qua thắp nến và để lại lời chúc.</p>
            <button type="button" className="wish-modal__btn" onClick={onClose}>
              Đóng
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
