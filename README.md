# Avatar Teamobi Studio

Game avatar pixel chill: phối tóc, mắt, áo, phụ kiện; có nhà, nội thất.

## Chạy trên máy

```bash
npm install
npm run dev      # mở http://localhost:3000
```

Build bản đưa lên web: `npm run build` (kết quả trong thư mục `dist/`).

## Ghi chú kỹ thuật

- Tóc là bitmap pixel trong `src/data/hairSprites.ts`. Mỗi kiểu có 3 lớp: `front` (phía trước), `frontBehind` (phần tóc nằm sau đầu/thân, vẽ trước thân để không che mặt/ngực) và `back` (nhìn sau).
- Mắt vẽ bằng code trong `src/engine/base2Renderer.ts`. Mắt **Long lanh** (`round_shine`) là mẫu chuẩn 7x7px; **Anima** (`anima`) to hơn, 9x10px.
