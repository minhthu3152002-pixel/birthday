// Tính mốc sinh nhật kế tiếp (hoặc xác định hôm nay chính là sinh nhật).
export function getBirthdayWindow({ month, day }, now = new Date()) {
  const year = now.getFullYear()
  const startOfToday = new Date(year, month - 1, day, 0, 0, 0, 0)
  const endOfToday = new Date(year, month - 1, day, 23, 59, 59, 999)

  if (now >= startOfToday && now <= endOfToday) {
    return { isToday: true, target: startOfToday }
  }

  const target = now > endOfToday ? new Date(year + 1, month - 1, day, 0, 0, 0, 0) : startOfToday
  return { isToday: false, target }
}

export function getTimeParts(diffMs) {
  const clamped = Math.max(0, diffMs)
  const totalSeconds = Math.floor(clamped / 1000)
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}
