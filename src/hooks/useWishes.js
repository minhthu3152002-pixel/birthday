import { useEffect, useState } from 'react'
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../firebase'

// Lắng nghe realtime danh sách lời chúc (wishes) của 1 room từ Firestore.
// Trả về { wishes, loading }. Nếu Firebase chưa được cấu hình, trả về mảng rỗng.
export function useWishes(roomId) {
  const [wishes, setWishes] = useState([])
  const [loading, setLoading] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!isFirebaseConfigured || !roomId) {
      setWishes([])
      setLoading(false)
      return
    }

    setLoading(true)
    const wishesQuery = query(
      collection(db, 'wishes'),
      where('room', '==', roomId),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(
      wishesQuery,
      (snapshot) => {
        setWishes(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
        setLoading(false)
      },
      (error) => {
        console.error('[useWishes] lỗi khi lắng nghe Firestore:', error)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [roomId])

  return { wishes, loading }
}
