# TIÊU CHUẨN THIẾT KẾ THÚ CƯNG (PET DESIGN STANDARD) — DHTTown

> **Lệnh chuẩn bắt buộc cho mọi AI thiết kế/cập nhật thú cưng (Pet) trong trò chơi này.**
> Bất kỳ khi nào người dùng yêu cầu thêm mới hoặc chỉnh sửa Pet, hãy đọc và tuân thủ nghiêm ngặt các quy tắc dưới đây trước khi viết code.

---

## 1. Quy tắc góc nhìn & Tư thế duy nhất (Single 3/4 Canonical Pose)
- **CHỈ VẼ 1 GÓC NHÌN DUY NHẤT**: Mọi pet phải được vẽ ở **tư thế nghiêng 3/4 hướng sang PHẢI** (3/4 diagonal side-profile, giống dáng mẫu thú cưỡi/pet chuẩn: đầu hơi xoay về phía người xem + hướng phải, thân nghiêng thấy rõ cả 4 chân/2 cánh/đuôi).
- **TUYỆT ĐỐI KHÔNG VẼ** các khung hình mặt chính diện (front), mặt sau lưng (back), hay 4 hướng riêng biệt (up/down/left/right).
- **Lật ngang khi di chuyển (Horizontal Flip)**:
  - Khi pet đi sang phải (`facing >= 0`): vẽ nguyên bản gốc hướng phải.
  - Khi pet đi sang trái (`facing < 0`): **chỉ cần lật ngược theo trục X** (`ctx.scale(-1, 1)`).
  - Việc giữ 1 dáng vẽ chuẩn duy nhất vừa giúp pet đẹp đồng bộ, có chiều sâu 3/4, vừa tối ưu bộ nhớ & hiệu năng cho máy cũ.

## 2. Chiều sâu 3/4 & Hoạt ảnh dáng đi tự nhiên (Natural Gait)
- **Không nhún nhảy thô kệch**: Cấm làm pet di chuyển bằng cách nhún toàn thân lên xuống cứng nhắc.
- **Chu kỳ bước chân có khớp (Articulated Stride)**:
  - Với pet 4 chân: dùng chu kỳ bước chân chéo 4 khung hình (`walkFrame 0..3`): chân trước bên gần vươn ra cùng chân sau bên xa đạp đẩy, rồi luân phiên bước chéo ngược lại; thân chỉ chuyển động nhẹ tự nhiên ~0–1px theo nhịp vai/hông.
  - Với pet bay / nổi: dùng nhịp vỗ cánh mượt hoặc lướt nhẹ kết hợp đuôi/lông chuyển động mềm mại.
- **Tạo khối 3/4 rõ nét**: Các chi ở phía xa (far-side legs/wing) phải đổ bóng tối màu hơn các chi ở phía gần (near-side) và vẽ phía sau thân để tạo cảm giác không gian 3D trên nền Pixel HD.

## 3. Tỷ lệ kích thước chuẩn so với nhân vật
- Nhân vật người chơi (Base2) cao khoảng **~83–84px** (tính từ đế giày `y = 98` lên đỉnh tóc).
- Quy đổi kích thước Pet dựa theo loại:
  - **Pet nhỏ (Small)**: ~22–28px chiều cao (~28%–33% nhân vật).
  - **Pet trung bình (Medium)**: ~30–36px chiều cao (~36%–43% nhân vật).
  - **Pet lớn (Large)**: ~42–46px chiều cao (~50% nhân vật) — ví dụ: *Siêu khuyển cảnh sát*.

## 4. Tối ưu hiệu năng & Pixel HD (Zero-Lag Rule)
- **Pixel HD sắc nét**: `imageSmoothingEnabled = false`, viền đậm tối màu sạch sẽ, đổ bóng đa tầng (highlight, midtone, shadow), chi tiết đặc trưng (mắt có catchlight trắng, trang phục/phụ kiện rõ nét).
- **Zero `shadowBlur`**: Không bao giờ dùng `ctx.shadowBlur` trong vòng lặp render.
- **Pre-bake Offscreen Cache + Low-FPS**: Vẽ sẵn các khung hình (ví dụ 4 khung đi bộ + 2 khung đứng yên ở ~4–6 FPS) vào `HTMLCanvasElement` cache trong `src/engine/petRenderer.ts`, và ở mỗi frame game chỉ gọi `drawImage` (hoặc `scale(-1, 1)` + `drawImage`).

## 5. Checklist tích hợp Pet mới
1. Khai báo metadata trong `src/data/petCatalog.ts` (`PetId`, `PET_CATALOG`).
2. Vẽ các khung hình 3/4 hướng phải + cache trong `src/engine/petRenderer.ts`.
3. Đảm bảo pet được Y-sort theo `groundY` ở các bản đồ (`XomCuiCanvas`, `DesertCanvas`, `HouseGameplayCanvas`, `RestaurantCanvas`).
4. Có thể nhận nuôi tại **Trạm Thú Cưng** (`PetStationModal.tsx`) và quản lý trong app **Thú cưng** trên Điện thoại (`PhoneOverlay.tsx`).
