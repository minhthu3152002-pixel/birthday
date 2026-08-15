import { useCallback, useEffect, useRef, useState } from 'react'
import './CandleLighter.css'

const HOLD_MS = 650
const TARGET = { x: 0.5, y: 0.38 }
const HIT_RADIUS = 0.16
const CAM_WIDTH = 480
const CAM_HEIGHT = 360

const hasGetUserMedia = Boolean(
  typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia
)

function drawCandleTarget(ctx, x, y, progress) {
  ctx.beginPath()
  ctx.arc(x, y, 28, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.lineWidth = 3
  ctx.stroke()

  if (progress > 0) {
    ctx.beginPath()
    ctx.arc(x, y, 28, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2)
    ctx.strokeStyle = '#ffd166'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.stroke()
  }

  ctx.font = '30px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('🕯️', x, y)
}

function drawFingerMarker(ctx, x, y) {
  ctx.beginPath()
  ctx.arc(x, y, 11, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255, 209, 102, 0.8)'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, y, 11, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = 2
  ctx.stroke()
}

export default function CandleLighter({ onComplete }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const cameraRef = useRef(null)
  const handsRef = useRef(null)
  const hoverStartRef = useRef(null)
  const litRef = useRef(false)

  const [phase, setPhase] = useState(hasGetUserMedia ? 'idle' : 'unsupported')

  const capturePhoto = useCallback(() => {
    const video = videoRef.current
    if (!video || !video.videoWidth) return null
    const c = document.createElement('canvas')
    const w = 480
    const h = Math.round((video.videoHeight / video.videoWidth) * w) || 360
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.translate(w, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, w, h)
    return c.toDataURL('image/jpeg', 0.85)
  }, [])

  const stopCamera = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop()
      cameraRef.current = null
    }
    if (handsRef.current) {
      handsRef.current.close()
      handsRef.current = null
    }
    const video = videoRef.current
    if (video && video.srcObject) {
      video.srcObject.getTracks().forEach((track) => track.stop())
      video.srcObject = null
    }
  }, [])

  const finishLighting = useCallback(() => {
    if (litRef.current) return
    litRef.current = true
    const photo = capturePhoto()
    setPhase('lit')
    stopCamera()
    setTimeout(() => onComplete(photo), 1100)
  }, [capturePhoto, stopCamera, onComplete])

  const onResults = useCallback(
    (results) => {
      const canvas = canvasRef.current
      if (!canvas || litRef.current) return
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const tx = TARGET.x * canvas.width
      const ty = TARGET.y * canvas.height

      const landmarks = results.multiHandLandmarks && results.multiHandLandmarks[0]
      let progress = 0

      if (landmarks) {
        const tip = landmarks[8]
        const mx = (1 - tip.x) * canvas.width
        const my = tip.y * canvas.height

        const dx = (mx - tx) / canvas.width
        const dy = (my - ty) / canvas.height
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < HIT_RADIUS) {
          if (hoverStartRef.current == null) hoverStartRef.current = performance.now()
          progress = Math.min(1, (performance.now() - hoverStartRef.current) / HOLD_MS)
        } else {
          hoverStartRef.current = null
        }

        drawCandleTarget(ctx, tx, ty, progress)
        drawFingerMarker(ctx, mx, my)
      } else {
        hoverStartRef.current = null
        drawCandleTarget(ctx, tx, ty, 0)
      }

      if (progress >= 1) {
        finishLighting()
      }
    },
    [finishLighting]
  )

  const startTracking = useCallback(async () => {
    setPhase('starting')
    try {
      const [{ Hands }, { Camera }] = await Promise.all([
        import('@mediapipe/hands'),
        import('@mediapipe/camera_utils'),
      ])

      const hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      })
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5,
      })
      hands.onResults(onResults)
      handsRef.current = hands

      const video = videoRef.current
      const camera = new Camera(video, {
        onFrame: async () => {
          if (handsRef.current) {
            await handsRef.current.send({ image: video })
          }
        },
        width: CAM_WIDTH,
        height: CAM_HEIGHT,
      })
      cameraRef.current = camera
      await camera.start()
      setPhase('tracking')
    } catch (err) {
      console.error('[CandleLighter] không thể bật webcam:', err)
      stopCamera()
      setPhase('denied')
    }
  }, [onResults, stopCamera])

  useEffect(() => stopCamera, [stopCamera])

  const skip = () => {
    stopCamera()
    onComplete(null)
  }

  return (
    <div className="candle-lighter">
      {phase === 'idle' && (
        <div className="candle-lighter__intro">
          <p className="candle-lighter__hint">
            🖐️ Bật webcam, đưa ngón trỏ đến ngọn nến và giữ yên để thắp sáng nó nhé!
          </p>
          <button type="button" className="candle-lighter__btn" onClick={startTracking}>
            Bật webcam để thắp nến
          </button>
          <button type="button" className="candle-lighter__skip" onClick={skip}>
            Bỏ qua, thắp nến bằng nút bấm
          </button>
        </div>
      )}

      {phase === 'starting' && <p className="candle-lighter__status">Đang bật webcam...</p>}

      {(phase === 'starting' || phase === 'tracking') && (
        <div className="candle-lighter__stage" hidden={phase !== 'tracking'}>
          <video ref={videoRef} className="candle-lighter__video" playsInline muted />
          <canvas
            ref={canvasRef}
            className="candle-lighter__canvas"
            width={CAM_WIDTH}
            height={CAM_HEIGHT}
          />
        </div>
      )}

      {phase === 'tracking' && (
        <>
          <p className="candle-lighter__hint">Đưa ngón trỏ vào vòng tròn 🕯️ và giữ yên...</p>
          <button type="button" className="candle-lighter__skip" onClick={skip}>
            Bỏ qua bước này
          </button>
        </>
      )}

      {phase === 'lit' && (
        <div className="candle-lighter__success">
          <span className="candle-lighter__success-icon">🕯️✨</span>
          <p>Đã thắp nến thành công!</p>
        </div>
      )}

      {(phase === 'denied' || phase === 'unsupported') && (
        <div className="candle-lighter__fallback">
          <p className="candle-lighter__hint">
            {phase === 'denied'
              ? 'Không thể truy cập webcam (có thể bạn đã từ chối quyền, hoặc thiết bị không hỗ trợ).'
              : 'Trình duyệt/thiết bị này không hỗ trợ webcam.'}{' '}
            Không sao, bạn vẫn có thể thắp nến theo cách thường!
          </p>
          <button type="button" className="candle-lighter__btn" onClick={skip}>
            🕯️ Thắp nến
          </button>
        </div>
      )}
    </div>
  )
}
