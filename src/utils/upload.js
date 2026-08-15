import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, storage } from '../firebase'

// Chuyển dataURL (ảnh chụp thắp nến) thành Blob để upload.
function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',')
  const mime = header.match(/:(.*?);/)[1]
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Blob([bytes], { type: mime })
}

// Upload 1 lời chúc mới: audio blob (bắt buộc) + ảnh thắp nến (optional).
// Trả về id document vừa tạo trong collection `wishes`.
export async function submitWish({ room, name, audioBlob, photoDataUrl }) {
  const safeName = name.trim().slice(0, 60) || 'Ẩn danh'
  const fileId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

  const audioRef = ref(storage, `wishes/${room}/${fileId}.webm`)
  await uploadBytes(audioRef, audioBlob, { contentType: audioBlob.type || 'audio/webm' })
  const audioUrl = await getDownloadURL(audioRef)

  let photoUrl = null
  if (photoDataUrl) {
    const photoBlob = dataUrlToBlob(photoDataUrl)
    const photoRef = ref(storage, `candle-photos/${room}/${fileId}.jpg`)
    await uploadBytes(photoRef, photoBlob, { contentType: 'image/jpeg' })
    photoUrl = await getDownloadURL(photoRef)
  }

  const docRef = await addDoc(collection(db, 'wishes'), {
    room,
    name: safeName,
    audioUrl,
    photoUrl,
    createdAt: serverTimestamp(),
  })

  return docRef.id
}
