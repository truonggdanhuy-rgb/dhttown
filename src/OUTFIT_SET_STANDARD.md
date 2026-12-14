# TIÊU CHUẨN HỆ THỐNG SET ĐỒ & MỞ RỘNG 10.000 SET — DHTTown

> **LỆNH BẮT BUỘC DÀNH CHO MỌI AI KHI THÊM / SỬA TRANG PHỤC (SET / TÓC / GIÀY):**
> Đọc kỹ file này trước khi viết bất kỳ dòng code nào. Mục tiêu của kiến trúc này là **giữ thư mục `src/` luôn gọn (không vượt ngưỡng kéo-thả 100 file của GitHub)** và **cho phép mở rộng lên 10.000+ set mà game vẫn nhẹ**.

---

## 1. Luật Vàng (Không Vi Phạm)

1. **TUYỆT ĐỐI KHÔNG tạo file `.ts` mới trong `src/engine/` hoặc `src/data/` cho từng set đồ mới** (không viết lại kiểu cũ như `tenSetOutfit.ts`, `tenSetHairSprites.ts`).
2. **TUYỆT ĐỐI KHÔNG sửa `base2Renderer.ts` hay `premiumEffects.ts` chỉ để thêm `if/else` cho set mới**, trừ khi có cơ chế render hoàn toàn mới chưa từng tồn tại.
3. Mọi set mới phải đi qua **1 Engine duy nhất**: `src/engine/unifiedOutfitEngine.ts` (theo chuẩn dữ liệu `UnifiedOutfitDefinition`).
4. **Sau mỗi bản cập nhật**, AI **bắt buộc** phải liệt kê rõ ở cuối câu trả lời cho người dùng:
   - **File đã sửa** (đường dẫn đầy đủ)
   - **File mới thêm** (nếu có)
   - **File cần xóa** (nếu có)

---

## 2. Kiến trúc 3 tầng hiện tại

1. **Engine vẽ dùng chung (`src/engine/unifiedOutfitEngine.ts`)**:
   - Đọc cấu trúc dữ liệu thuần `UnifiedOutfitDefinition` và tự động vẽ đủ các lớp theo thứ tự chuẩn của `base2Renderer.ts`:
     - `hair.frontBehind`: Lớp tóc sau đầu/sau cổ (chỉ vẽ khi nhìn mặt trước).
     - `hair.front` / `hair.back`: Mũ, tóc, râu (hỗ trợ xếp nhiều layer; hỗ trợ `mirrored: true` chỉ lưu nửa trái để giảm 50% dung lượng; hỗ trợ `baseSheetHairId` + `sliceStart` mượn tóc từ `hairSprites.ts`).
     - `behindBody`: Dải lụa, cánh, hào quang vẽ phía sau thân (trước PASS 1).
     - `top.sleeves`: Tay áo khớp động theo cánh tay (`outlineRadius`, `outlineRatio`, các đoạn `segments[]` theo `ratio` từ vai `0` → bàn tay `1`, `cuffRect`, `endCapRadius`, `leftArmBadge`).
     - `top.front` / `top.back`: Thân áo (mặc định `ox: 35` hoặc `36`, `oy: 51`).
     - `bottomSkirt`: Váy / vạt áo dưới khi mặc `bottomId` (có `front`, `back`, `frontSit`, `backSit`).
     - `topSkirtOverlay`: Vạt áo hoặc phụ kiện hông vẽ đè ở PASS 5 theo `topId` (ví dụ vạt áo Tây Bắc Nam, túi/lông vũ hông Thổ Dân).
     - `boots`: Giày/xà cạp theo từng chân (`ops`: `bitmap` hoặc `rect`, tọa độ tương đối theo `[sx, legBottom]`).
     - `vfx`: Hiệu ứng lấp lánh (`hairFrontSparkles`, `hairBackSparkles`, `chestFrontSparkles`, `chestBackSparkles` với `kind: 'gold' | 'bling' | 'jewel'`) và hạt bay (`motes`), tự động vẽ bởi `premiumEffects.ts`.

2. **Dữ liệu Set tích hợp sẵn (`src/data/builtInSetPacks.ts`)**:
   - Chứa các set cao cấp đang có sẵn (`thuong_quan`, `phuc_than`, `tho_dan_male`, `tho_dan_female`, `tay_bac_male`, `tay_bac_female`) để hiển thị ngay lập tức từ frame đầu tiên.
   - Khi số lượng set còn ít (**< 200–300 set**), có thể thêm trực tiếp object `UnifiedOutfitDefinition` vào `BUILT_IN_SET_PACKS` (hoặc chia tối đa 2–3 file theo chủ đề trong `src/data/`). **Không tạo mỗi set 1 file!**

3. **Hệ thống Gói JSON ngoài + Lazy Load (`src/engine/packLoader.ts` + `public/packs/`)**:
   - **Dành cho quy mô 300 → 10.000+ set**:
   - Dữ liệu vẽ (`UnifiedOutfitDefinition[]`) được đóng gói thành từng file JSON **~100 set/file** nằm ngoài `src/`:
     - `public/packs/manifest.json`: Mục lục nhẹ chứa danh sách pack (`packs[]`) và thông tin shop (`sets[]`, `hairs[]`).
     - `public/packs/pack_001.json`, `pack_002.json`, ... (theo mẫu `public/packs/_TEMPLATE_pack_001.json`): 10.000 set = chỉ 100 file JSON, không làm phình bundle JS và không làm chậm lúc mở game.
   - `packLoader.ts` tự động tải đúng file JSON khi người chơi mở shop hoặc mặc set đó, rồi tự xóa cache ảnh mẫu để `AvatarCanvas` & `MannequinThumb` cập nhật ngay.
   - Nếu sau này vượt giới hạn dung lượng GitHub hoặc muốn host ảnh/JSON ngoài: chỉ cần đẩy thư mục `packs/` lên **Cloudflare R2 / Firebase Storage / GitHub Releases** và đổi `"packsBaseUrl"` trong `public/packs/manifest.json` sang URL CDN đó.

---

## 3. Quy trình nhanh để AI thêm 1 Set mới

### Cách A — Thêm set nhanh vào bundle có sẵn (khi tổng set < 300):
1. Mở `src/data/builtInSetPacks.ts`, thêm 1 object `UnifiedOutfitDefinition` (dùng `mirrored: true` cho mọi sprite đối xứng để tiết kiệm 50% chữ) và đưa vào mảng `BUILT_IN_SET_PACKS`.
2. Mở `src/data/catalog.ts`, thêm vào `SET_CATALOG`, `PRESET_CATALOG`, `FASHION_SET_BUNDLES` (và `PREMIUM_SET_IDS` / `SUPREME_SET_IDS` nếu có).
3. Nếu muốn IDE gợi ý tên ID: thêm ID mới vào `src/types/avatar.ts` (`HairStyleId`, `TopId`, `BottomId`, `SetId`) — lưu ý các kiểu này đã cho phép chuỗi mở `(string & {})` nên không bắt buộc.
4. **Kết quả:** Chỉ sửa 2–3 file cũ, **0 file mới** trong `src/`.

### Cách B — Thêm hàng loạt 100 – 10.000 set qua JSON Pack (không đụng vào `src/`):
1. Tạo hoặc cập nhật file `public/packs/pack_XXX.json` (gom ~100 set mỗi file theo cấu trúc `public/packs/_TEMPLATE_pack_001.json`).
2. Thêm mục lục gói và metadata các set mới vào `public/packs/manifest.json` (`packs[]`, `sets[]`, `hairs[]`).
3. `BoutiqueShopModal`, `HairSalonModal`, `catalog.ts`, `base2Renderer.ts` và `premiumEffects.ts` sẽ **tự động nhận diện, tải lười và hiển thị đầy đủ** mà không cần sửa bất kỳ file `.ts/.tsx` nào trong `src/`!

---

## 4. Lưu ý tối ưu hiệu năng & Pixel HD
- **Không dùng `ctx.shadowBlur`** trong vòng lặp render.
- Luôn giữ `imageSmoothingEnabled = false` và viền tối `#1B120E` sắc nét.
- Với các set có kỹ năng đặc biệt riêng (như *Thượng Quan* xử án, *Phúc Thần* ban lộc), chỉ tạo file VFX chuyên biệt nếu cần timeline động tác + âm thanh + NPC riêng; mọi hiệu ứng lấp lánh/hạt bay thông thường đều khai báo trực tiếp qua trường `vfx` trong `UnifiedOutfitDefinition`.
