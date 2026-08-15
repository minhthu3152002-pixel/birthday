// Cấu hình 3 "room" sinh nhật.
// birthday: { month, day } — dùng để tính đếm ngược tới lần sinh nhật kế tiếp.
//
// LƯU Ý: Ngày sinh của Gia Hân và Thảo Vy chưa được xác nhận khi tạo project
// này, nên đang để tạm 1/1. Hãy sửa lại đúng ngày trước khi chia sẻ link cho
// mọi người, để đồng hồ đếm ngược chạy đúng!
export const rooms = [
  {
    id: 'gia-han',
    name: 'Gia Hân',
    birthday: { month: 1, day: 1 }, // TODO: sửa lại đúng ngày sinh của Gia Hân
    tagline: 'Nắng ấm và những điều dịu dàng',
    theme: {
      primary: '#f7b6c2',
      secondary: '#ffe0e9',
      accent: '#e88fa3',
      bg: 'linear-gradient(160deg, #fff5f7 0%, #ffe0e9 55%, #f7b6c2 100%)',
      icon: '🌸',
    },
  },
  {
    id: 'thao-vy',
    name: 'Thảo Vy',
    birthday: { month: 1, day: 1 }, // TODO: sửa lại đúng ngày sinh của Thảo Vy
    tagline: 'Trong trẻo như bầu trời mùa hạ',
    theme: {
      primary: '#9ecbe8',
      secondary: '#e3f2fd',
      accent: '#6fa8d6',
      bg: 'linear-gradient(160deg, #f2fbff 0%, #e3f2fd 55%, #9ecbe8 100%)',
      icon: '🦋',
    },
  },
  {
    id: 'uyen-nhi',
    name: 'Uyển Nhi',
    birthday: { month: 8, day: 16 },
    tagline: 'Ngọt ngào như một giấc mơ nhỏ',
    theme: {
      primary: '#c9b6f7',
      secondary: '#f1e9ff',
      accent: '#a184e0',
      bg: 'linear-gradient(160deg, #faf7ff 0%, #f1e9ff 55%, #c9b6f7 100%)',
      icon: '🌙',
    },
  },
]

export function getRoomById(id) {
  return rooms.find((room) => room.id === id)
}
