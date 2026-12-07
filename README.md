# Vietnam Accounting Learning Web

Nền tảng học tập và thực hành kế toán doanh nghiệp Việt Nam theo lộ trình **30 ngày — 10 học phần — 100 khái niệm**, kết hợp bàn thực hành định khoản kép, tính giá vốn & giá thành (VAS 02), kiểm toán chứng từ thuế GTGT/TNDN và lập Báo cáo Tài chính (B01-DN, B02-DN, B03-DN).

---

## 1. Kiến Trúc Monorepo

| Thành phần | Thư mục | Công nghệ chính | Vai trò |
|---|---|---|---|
| **Frontend SPA** | `src/` | React 18, TypeScript 5.7 (`strict`), Vite 6, Tailwind CSS | Giao diện học tập, Offline-first (IndexedDB + `localStorage` fallback + Service Worker), Pure Domain Engines |
| **Test Suite (Frontend)** | `tests/` | Vitest 3, React Testing Library, `fake-indexeddb` | Kiểm thử 4 tầng: Unit, E2E, Stress, Adversarial |
| **Backend API** | `server/` | Go 1.23, PostgreSQL (`pgx`), Argon2id, OAuth 2.1 PKCE S256, RS256 JWKS | Xác thực OAuth 2.1 và đồng bộ dữ liệu đám mây đa thiết bị |
| **Báo cáo & Tài liệu** | `reports/`, `public/` | Markdown, JSON-LD, WebMCP (`llms.txt`, `auth.md`) | Hồ sơ kiểm toán và tài liệu chuẩn hóa |

---

## 2. Chế Độ Kế Toán & Nghiệp Vụ Hỗ Trợ

- **Thông tư 99/2025/TT-BTC** (`162` mục / `71` tài khoản cấp 1 — hiệu lực `01/01/2026`, thay thế Thông tư 200; bổ sung `1383`, `215`, `2295`, `2414`, `332`, `82112`, bỏ `142`, `144`, `223` và bỏ trích trước sửa chữa lớn TSCĐ theo Khoản 4 Điều 30).
- **Thông tư 58/2026/TT-BTC** (`14` mục đối chiếu chuyển đổi + `11` mẫu sổ đơn giản hóa `S1–S4d-DNSN`, BCTC rút gọn `B01-DNSN`/`B02-DNSN` và miễn BCTC cho hộ/DN nộp thuế theo `%` doanh thu). Đồng bộ **Thông tư 152/2025/TT-BTC** (kế toán hộ kinh doanh thay TT 88/2021) và **Thông tư 118/2026/TT-BTC** (IFRS tự nguyện từ `01/01/2027` tại Trung tâm tài chính quốc tế).
- **Thông tư 200/2014/TT-BTC** (`156` tài khoản — dùng đối chiếu lịch sử) & **Thông tư 133/2016/TT-BTC** (`57` tài khoản DNNVV + rào chắn chặn `13` tài khoản cấm kèm gợi ý thay thế).
- **Phòng Công Cụ Thuế 2026–2027 (6 công cụ + Radar 2027)**: Thuế TMĐT (`NĐ 117/2025` & `NĐ 141/2026`), Khấu trừ R&D 200%/150% (`Luật 67/2025` & `NĐ 320/2025` trên chỉ tiêu giảm `B11/B12/B12a` có trần không gây lỗ), Lương Gross→Net & TNCN 5 bậc (`Luật 109/2025`, `NQ 110/2025`, mức tham chiếu BHXH `NĐ 161/2026` & lương tối thiểu vùng I–IV `NĐ 293/2025` → `NĐ 399/2026`, `Luật Việc làm 74/2025`), Thuế TNDN phân bậc `15%/17%/20%`, giảm `30%` (`NĐ 398/2026` gồm chống chia/tách) & `Luật 33/2026/QH16` (miễn TNDN 3 năm DNNVV mới, tùy chọn `%` DT `≤ 10 tỷ` từ `01/01/2027`), Kiểm tra GTGT `8% → 10%` mốc 2027 (`NĐ 174/2025`), và Thuế Nhà thầu FCT (`TT 89/2026`).
- **Sư phạm & Bảo mật Dữ liệu**: Chẩn đoán đầu vào ZPD (mở khóa nhanh có kiểm soát điều kiện tiên quyết), hàng đợi ôn tập ngắt quãng SM-2 (`1/3/7/14/30` ngày), 3 tình huống kiểm toán ngược Capstone DOK 4 (barem `25/50/25`), và đồng thuận bảo vệ dữ liệu cá nhân theo **Luật BVDLCN 91/2025/QH15 & NĐ 356/2025/NĐ-CP**.
- **Chính sách thuế & VAS**: Cấm LIFO theo VAS 02, bóc tách chi phí vượt định mức sang TK 632, bãi bỏ lệ phí môn bài từ `01/01/2026` (`NQ 198/2025/QH15` & xử lý xóa nợ `NQ 63/2026/QH16`), kiểm tra ngưỡng không dùng tiền mặt theo ngày (`≥ 5 triệu` từ `01/07/2025` theo Luật GTGT `48/2024`; `≥ 20 triệu` lịch sử), và rủi ro MST `03`/`04` theo `NĐ 254/2026`, `NĐ 252/2026`, `NĐ 310/2025`, `NĐ 291/2026`.

---

## 3. Cài Đặt & Chạy Cục Bộ (Local Development)

### Frontend (`d:\myproject\vietnam-accounting-learning-web`)

```bash
npm install
npm run dev
```

Mặc định ứng dụng chạy tại `http://localhost:5173`.

### Backend (`server/`)

Xem hướng dẫn chi tiết tại [`server/README.md`](server/README.md):

```bash
cd server
cp .env.example .env   # Cấu hình JWT_SIGNING_KEY và biến môi trường
docker compose up -d postgres
go run ./cmd/server
```

### Khởi chạy toàn bộ stack bằng Docker Compose

- Chỉ chạy Frontend Web (mặc định cho deploy):
  ```bash
  docker compose up -d --build
  ```
- Chạy Fullstack (`web` + `api` + `postgres`, yêu cầu đã tạo `server/.env`):
  ```bash
  docker compose --profile fullstack up -d --build
  ```

---

## 4. Kiểm Tra Chất Lượng, Build & Test

```bash
# Kiểm tra TypeScript (strict)
npx tsc --noEmit

# Chạy ESLint
npm run lint

# Đóng gói production
npm run build

# Chạy toàn bộ test Frontend (Vitest)
npm test

# Xuất báo cáo độ bao phủ test (Coverage)
npm run test:coverage

# Chạy toàn bộ test Backend (Go)
cd server && go test -count=1 ./...
```
