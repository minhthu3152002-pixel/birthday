# 📻 Radio Lời Chúc Sinh Nhật

Web app mừng sinh nhật 3 người bạn — **Gia Hân**, **Thảo Vy**, **Uyển Nhi**. Ai có link
cũng vào được, không cần đăng nhập: nhập tên, thắp một ngọn nến bằng cử chỉ tay qua
webcam, rồi ghi âm một lời chúc. Lời chúc trở thành một "kênh radio" mà mọi người
có thể dò lại nghe sau này.

## Tính năng

- 🏠 Trang chủ với 3 "cổng" phòng, mỗi người một bảng màu riêng
- 🎂 Bánh kem có số nến sáng = số lời chúc đã ghi cho người đó
- 🖐️ Thắp nến bằng cử chỉ tay qua webcam (MediaPipe Hands, chạy hoàn toàn phía
  client) — đưa ngón trỏ đến gần ngọn nến trên màn hình và giữ yên; nếu không có
  webcam vẫn có nút thắp nến thường
- 📸 Chụp lại khoảnh khắc thắp nến, dán lên "board kỷ niệm" kiểu polaroid
- ⏳ Đếm ngược real-time đến sinh nhật, tự chuyển sang lời chúc mừng khi đến ngày
- 📻 Radio dò kênh để nghe lại từng lời chúc đã ghi
- 🎙️ Ghi âm lời chúc mới (tối đa 30 giây) bằng `MediaRecorder`, nghe lại trước khi gửi

## Tech stack

- React + Vite
- MediaPipe Hands (`@mediapipe/hands`, `@mediapipe/camera_utils`) cho nhận diện tay
- Firebase Firestore (metadata lời chúc) + Firebase Storage (file audio/ảnh)
- Không có server riêng, không có đăng nhập

## Chạy thử ở local

```bash
npm install
cp .env.example .env   # rồi điền config Firebase (xem hướng dẫn bên dưới)
npm run dev
```

Nếu chưa điền `.env`, app vẫn chạy được để xem giao diện — chỉ là lời chúc sẽ
không lưu lại được (sẽ có cảnh báo nhỏ trong từng room).

## ⚠️ Việc cần làm trước khi chia sẻ link cho bạn bè

Ngày sinh của **Gia Hân** và **Thảo Vy** hiện đang để tạm là **1/1** trong file
[`src/config/rooms.js`](src/config/rooms.js) vì chưa có thông tin chính xác lúc tạo
project. Hãy mở file đó và sửa lại đúng ngày sinh trước khi gửi link, để đồng hồ
đếm ngược chạy đúng. Ngày sinh của Uyển Nhi (16/8) đã được điền sẵn.

```js
// src/config/rooms.js
birthday: { month: 1, day: 1 }, // TODO: sửa lại đúng ngày sinh
```

## Thiết lập Firebase (free — Spark plan)

1. Vào [Firebase console](https://console.firebase.google.com) → **Add project** →
   đặt tên tuỳ ý (không cần bật Google Analytics).
2. Trong project, vào **Build → Firestore Database → Create database** → chọn
   **Start in production mode** (rules sẽ dùng file có sẵn ở bước 5) → chọn khu vực
   gần bạn nhất.
3. Vào **Build → Storage → Get started** → cũng chọn production mode, cùng khu vực.
4. Vào **Project settings** (icon bánh răng) → tab **General** → cuộn xuống
   **Your apps** → bấm biểu tượng Web `</>` → đặt tên app → **Register app**.
   Firebase sẽ hiện ra một đoạn `firebaseConfig` — copy các giá trị đó vào file
   `.env` theo mẫu ở `.env.example`.
5. Áp dụng rules bảo mật: mở tab **Firestore Database → Rules**, dán nội dung file
   [`firestore.rules`](firestore.rules) vào rồi **Publish**. Làm tương tự với tab
   **Storage → Rules** và file [`storage.rules`](storage.rules).
   - Các rules này cho phép ai cũng đọc/gửi lời chúc mới (đúng với tinh thần
     "không cần đăng nhập"), nhưng **không ai sửa/xoá được** lời chúc đã gửi, và
     giới hạn dung lượng file audio (< 5MB) / ảnh (< 3MB) để tránh phát sinh phí
     ngoài ý muốn trên gói miễn phí.

Sau khi hoàn tất, `.env` của bạn sẽ trông như:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=ten-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=ten-project
VITE_FIREBASE_STORAGE_BUCKET=ten-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
```

## Deploy (Vercel hoặc Netlify — free tier)

App là static site (build ra thư mục `dist/`), không cần server riêng.

### Vercel

1. Import repo này vào [vercel.com](https://vercel.com) (New Project).
2. Framework preset: **Vite**. Build command: `npm run build`. Output dir: `dist`.
3. Vào **Settings → Environment Variables**, thêm 6 biến `VITE_FIREBASE_*` giống
   file `.env`.
4. Deploy.

### Netlify

1. Import repo vào [app.netlify.com](https://app.netlify.com) (Add new site).
2. Build command: `npm run build`. Publish directory: `dist`.
3. Vào **Site configuration → Environment variables**, thêm 6 biến `VITE_FIREBASE_*`.
4. Deploy.

## Cấu trúc dữ liệu Firestore

Collection `wishes`:

```ts
{
  room: 'gia-han' | 'thao-vy' | 'uyen-nhi',
  name: string,          // tên người gửi lời chúc
  audioUrl: string,      // link file audio trong Firebase Storage
  photoUrl: string | null, // link ảnh chụp khoảnh khắc thắp nến (null nếu bỏ qua webcam)
  createdAt: Timestamp,
}
```

## Lưu ý về quyền truy cập

- App sẽ xin quyền **webcam** (bước thắp nến, có thể bỏ qua) và **micro** (bước
  ghi âm, bắt buộc để gửi lời chúc). Nếu người dùng từ chối quyền, app sẽ hiện
  thông báo hướng dẫn thay vì bị đứng im.
- Ghi âm giới hạn 30 giây/lời chúc để tránh tốn dung lượng Storage.
