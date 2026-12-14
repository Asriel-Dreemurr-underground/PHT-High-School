# Hướng dẫn kết nối Firebase (Giai đoạn 4) — THPT Phạm Hồng Thái Cosmic Portal

Dự án đã tích hợp sẵn **Firebase Authentication** và **Cloud Firestore** (trong `js/firebase-service.js`) kèm tệp quy tắc bảo mật chuẩn **`firestore.rules`**. Khi chưa điền khóa cấu hình, trang web tự động chạy ở chế độ **Local Demo** (`localStorage`). Để bật lưu dữ liệu thật cho cả trường, hãy làm theo 5 bước sau:

## Bước 1: Tạo dự án Firebase
1. Truy cập [Firebase Console](https://console.firebase.google.com/) và chọn **Create a project** (ví dụ: `pht-cosmic-portal`).
2. Vào **Project Settings** (biểu tượng bánh răng) → mục **Your apps** → chọn biểu tượng **Web (`</>`)** → đăng ký app để lấy đoạn `firebaseConfig`.

## Bước 2: Dán `firebaseConfig` vào dự án
Mở tệp `js/firebase-config.js` và thay thế các giá trị `YOUR_*` bằng thông số bạn vừa copy từ Firebase Console:

```javascript
window.PHT_FIREBASE_CONFIG = {
  apiKey: "...",
  authDomain: "ten-du-an.firebaseapp.com",
  projectId: "ten-du-an",
  storageBucket: "ten-du-an.firebasestorage.app",
  messagingSenderId: "...",
  appId: "..."
};
```

## Bước 3: Bật Firebase Authentication
Trong Firebase Console → **Build → Authentication → Sign-in method**:
- Bật **Email/Password**.
- (Khuyến nghị) Bật **Google** để học sinh và giáo viên đăng nhập nhanh bằng tài khoản Google.
- Nếu chạy thử ở máy cá nhân hoặc deploy lên tên miền riêng, vào **Authentication → Settings → Authorized domains** và kiểm tra đã có `localhost` cũng như tên miền deploy (ví dụ `ten-du-an.web.app`).

## Bước 4: Tạo Cloud Firestore và áp dụng `firestore.rules`
1. Trong Firebase Console → **Build → Firestore Database → Create database** (chọn vùng gần Việt Nam nhất như `asia-southeast1` – Singapore).
2. Vào tab **Rules**, dán toàn bộ nội dung từ tệp `firestore.rules` của dự án và bấm **Publish** (hoặc triển khai bằng CLI: `npx -y firebase-tools@latest deploy --only firestore:rules`).

### Cấu trúc dữ liệu được bảo vệ bởi `firestore.rules`
- `users/{uid}`: Hồ sơ cá nhân (tên, vai trò `student`/`teacher`, lớp, chòm sao yêu thích, CLB đã lưu, theme, ngôn ngữ). Chỉ chính chủ (`request.auth.uid == uid`) được đọc/ghi.
- `wishes/{wishId}`: Lời nhắn trên **Quỹ đạo Kỷ niệm**. Mọi người đều xem được trên bầu trời sao, nhưng chỉ tài khoản đã đăng nhập mới tạo được ngôi sao gắn với `uid` của mình và chỉ chính chủ mới xóa được ngôi sao của mình.

## Bước 5: Đưa trang web lên mạng (Deploy)
Bạn có thể chọn 1 trong 2 cách miễn phí:
- **Firebase Hosting:**
  ```bash
  npx -y firebase-tools@latest login
  npx -y firebase-tools@latest init hosting
  npx -y firebase-tools@latest deploy
  ```
- **Vercel / Netlify / GitHub Pages:** Đẩy toàn bộ thư mục `pham-hong-thai-cosmos` lên repository GitHub và bật Pages hoặc kết nối Vercel/Netlify (không cần bước build).
