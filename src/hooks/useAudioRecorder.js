import { useCallback, useEffect, useRef, useState } from 'react'

export const MAX_RECORD_SECONDS = 30

// Ghi âm bằng MediaRecorder API, tự động dừng sau MAX_RECORD_SECONDS.
export function useAudioRecorder() {
  const [status, setStatus] = useState('idle') // idle | recording | stopped | denied
  const [seconds, setSeconds] = useState(0)
  const [audioUrl, setAudioUrl] = useState(null)
  const [audioBlob, setAudioBlob] = useState(null)

  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }, [])

  const start = useCallback(async () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(null)
    setAudioBlob(null)
    setSeconds(0)
    chunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }

      recorder.onstop = () => {
        cleanupStream()
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
        setStatus('stopped')
      }

      recorder.start()
      setStatus('recording')

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          const next = prev + 1
          if (next >= MAX_RECORD_SECONDS) {
            stop()
          }
          return next
        })
      }, 1000)
    } catch (err) {
      console.error('[useAudioRecorder] không thể truy cập micro:', err)
      setStatus('denied')
    }
  }, [audioUrl, cleanupStream, stop])

  const reset = useCallback(() => {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(null)
    setAudioBlob(null)
    setSeconds(0)
    setStatus('idle')
    chunksRef.current = []
  }, [audioUrl])

  useEffect(() => {
    return () => {
      cleanupStream()
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { status, seconds, audioUrl, audioBlob, start, stop, reset }
}
