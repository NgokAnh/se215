# SE215 – UniVerse App

Ứng dụng di động xây dựng bằng **React Native (Expo)** và **TypeScript**, triển khai giao diện theo thiết kế Figma của nhóm. Đây là sản phẩm của môn SE215.

## Công nghệ sử dụng

- [Expo](https://expo.dev/) + React Native
- TypeScript
- Expo Router (điều hướng theo cấu trúc file trong `src/app`)
- Font: Be Vietnam Pro

## Yêu cầu cài đặt

- [Node.js](https://nodejs.org/) **>= 22.13.0** (khuyến nghị dùng bản LTS mới nhất)
- [Git](https://git-scm.com/)
- Ứng dụng **Expo Go** trên điện thoại:
  - iPhone: tải trên App Store
  - Android: tải trên Google Play

Kiểm tra phiên bản Node:

```bash
node -v
```

## Cách chạy dự án

```bash
# 1. Clone dự án
git clone https://github.com/NgokAnh/se215.git
cd se215

# 2. Cài thư viện
npm install

# 3. Khởi động
npx expo start
```

Sau khi chạy lệnh cuối, Terminal sẽ hiện mã QR:

- **iPhone:** mở app Camera, quét QR, bấm mở bằng Expo Go.
- **Android:** mở Expo Go, chọn *Scan QR code*.

> Điện thoại và máy tính phải dùng **cùng một mạng Wi-Fi**.
> Nếu không kết nối được (Wi-Fi chặn, khác mạng), chạy ở chế độ tunnel:
>
> ```bash
> npx expo start --tunnel
> ```

## Cấu trúc thư mục

```
se215/
├── app.json              # Cấu hình Expo
├── index.ts              # Điểm vào của ứng dụng
├── assets/
│   ├── fonts/            # Font Be Vietnam Pro
│   └── figma/            # Ảnh, icon (SVG/PNG) xuất từ Figma
├── design-reference/     # Tài liệu tham chiếu thiết kế (ảnh chụp, mô tả frame)
├── scripts/              # Script hỗ trợ thu thập/kiểm tra asset Figma
└── src/
    ├── app/              # Route của Expo Router (_layout.tsx, index.tsx)
    ├── design/           # Các màn hình theo nhóm tính năng
    │   ├── AccountScreens.tsx
    │   ├── AssistantScreens.tsx
    │   ├── CareerScreens.tsx
    │   ├── CommunityScreens.tsx
    │   ├── LearningScreens.tsx
    │   ├── LearningMoreScreens.tsx
    │   └── catalog.ts
    ├── AppShell.tsx      # Khung ứng dụng
    ├── FigmaHome.tsx     # Màn hình chính
    ├── FigmaOnboarding.tsx
    ├── FigmaTabs.tsx     # Thanh tab
    └── figma-assets-*.ts # Khai báo asset theo từng frame Figma
```

## Các lệnh hữu ích

| Lệnh | Mô tả |
|---|---|
| `npx expo start` | Chạy ứng dụng ở chế độ phát triển |
| `npx expo start --tunnel` | Chạy qua tunnel khi khác mạng |
| `npx expo start -c` | Chạy và xóa cache (dùng khi gặp lỗi lạ) |
| `npx tsc --noEmit` | Kiểm tra lỗi TypeScript |
| `npm run lint` | Kiểm tra code style (nếu đã cấu hình) |


**Expo Go báo lệch phiên bản SDK.** Cập nhật SDK của dự án:

```bash
npx expo install expo@latest
npx expo install --fix
```

**Không quét được QR / app không tải.** Kiểm tra cùng Wi-Fi, tắt VPN, hoặc dùng `npx expo start --tunnel`.
