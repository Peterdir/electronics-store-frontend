# TEC — Electronics Store Frontend

Ứng dụng web thương mại điện tử chuyên doanh thiết bị công nghệ (**TEC — Thiết bị công nghệ chính hãng**), xây dựng bằng React 19, TypeScript và Vite, kết nối với hệ thống backend Spring Boot.

---

## Tính năng chính

### Cửa hàng & Mua sắm (Storefront)
- **Trang chủ**: Giao diện dark-mode hiện đại kết hợp khu vực giới thiệu 3D tương tác (`Three.js` / `@react-three/fiber`), hiển thị danh mục và sản phẩm nổi bật.
- **Danh mục & Sản phẩm (`/products`, `/products/:id`)**: Tìm kiếm có gợi ý, lọc theo danh mục, thương hiệu, khoảng giá và sắp xếp; chọn biến thể/SKU theo màu sắc và cấu hình (tự động chọn biến thể còn hàng), xem đánh giá công khai từ khách hàng.
- **So sánh sản phẩm (`/compare`)**: Đối chiếu thông số kỹ thuật trực quan giữa nhiều sản phẩm.
- **Giỏ hàng (`/cart`)**: Hỗ trợ cả khách vãng lai (lưu cục bộ với Zustand persist) và khách đăng nhập (đồng bộ server cart, tự động hợp nhất giỏ hàng sau khi đăng nhập/xác thực email).
- **Thanh toán (`/checkout`, `/checkout/success/:orderId`, `/payment/result`)**:
  - Đặt hàng từ giỏ hàng hoặc **Mua ngay** (Buy Now).
  - Cơ chế giữ chỗ tồn kho (reservation) kèm đồng hồ đếm ngược, thanh thông báo toàn cục để tiếp tục hoặc hủy phiên giữ chỗ và khôi phục phiên khi tải lại trang.
  - Áp dụng mã giảm giá từ ví voucher hoặc nhập mã trực tiếp.
  - Hỗ trợ thanh toán **COD** và cổng thanh toán trực tuyến **VNPay**.
- **Tra cứu đơn hàng khách vãng lai (`/track-order`)**: Xác thực không cần tài khoản qua liên kết một lần gửi về email và phiên cookie `HttpOnly` để theo dõi trạng thái, thanh toán VNPay hoặc hủy đơn (xem thêm [`docs/guest-orders.md`](docs/guest-orders.md)).
- **Ưu đãi & Chính sách (`/coupons`, `/policies/:slug`)**: Sưu tầm mã giảm giá công khai và đọc các trang chính sách giao hàng, thanh toán, đổi trả (làm sạch nội dung HTML bằng DOMPurify).

### Tài khoản khách hàng (`/account/*`)
- **Xác thực & Bảo mật**: Đăng ký/đăng nhập bằng email, xác thực email, gửi lại email xác thực, quên/đặt lại mật khẩu, đăng nhập bằng **Google Sign-In** và luồng thiết lập mật khẩu cho tài khoản Google.
- **Quản lý cá nhân**: Cập nhật thông tin hồ sơ (`/account/profile`), đổi mật khẩu (`/account/password`), quản lý sổ địa chỉ giao hàng (`/account/addresses`).
- **Đơn hàng & Sau mua**: Theo dõi lịch sử và chi tiết đơn hàng (`/account/orders`, `/account/orders/:id`), hủy đơn, thanh toán lại, mua lại, gửi yêu cầu đổi trả kèm hình ảnh (`/account/returns/new`).
- **Đánh giá, Yêu thích & Voucher**: Viết/sửa/xóa đánh giá kèm ảnh (`/account/reviews`), quản lý sản phẩm yêu thích (`/account/wishlist`) và ví mã giảm giá cá nhân (`/account/coupons`).

### Khu vực quản trị (`/admin/*`)
Hỗ trợ phân quyền theo vai trò (**RBAC**: `ADMIN`, `MANAGER`, `STAFF`) với lazy-loading theo từng module:
- **Tổng quan & Báo cáo (`/admin/dashboard`, `/admin/reports`)**: Thống kê vận hành, biểu đồ theo khoảng thời gian, xem trước và xuất báo cáo định dạng CSV.
- **Quản lý đơn hàng & Đổi trả (`/admin/orders`, `/admin/orders/:id`, `/admin/return-requests`)**: Xử lý vòng đời đơn hàng, xác nhận thu tiền COD, kiểm soát thanh toán VNPay trước khi giao hàng, xét duyệt yêu cầu đổi trả và bằng chứng ảnh.
- **Quản lý sản phẩm & Tồn kho (`/admin/products`, `/admin/categories`, `/admin/brands`, `/admin/inventory`)**: Tạo/sửa sản phẩm, quản lý biến thể SKU, ảnh sản phẩm, bật/ngừng bán biến thể, điều chỉnh nhập/xuất tồn kho và xem lịch sử kho.
- **Quản lý đánh giá, Mã giảm giá & Người dùng (`/admin/reviews`, `/admin/coupons`, `/admin/users`, `/admin/users/:id`)**: Phản hồi và ẩn/hiện đánh giá, tạo/sửa/bật-tắt coupon, quản lý vai trò và trạng thái tài khoản người dùng.

---

## Công nghệ sử dụng

| Nhóm | Thư viện / Công cụ |
|---|---|
| Core | React 19, TypeScript 5.9, Vite 8 |
| Routing | React Router 7 |
| Styling & UI | Tailwind CSS 4, `@base-ui/react`, `shadcn`, Lucide React, Motion, Geist Variable Font |
| 3D Graphics | Three.js, `@react-three/fiber` |
| State & Data Fetching | TanStack Query 5, Zustand 5, Axios |
| Form & Validation | React Hook Form, Zod 4, `@hookform/resolvers` |
| Tiện ích & Bảo mật | DOMPurify, Sonner (toast notifications), `@vercel/analytics` |
| Kiểm thử & Chất lượng | Node.js Test Runner (`node --test`), V8 Coverage, ESLint 10, `openapi-typescript` |

---

## Cấu trúc thư mục

```text
electronics-store-frontend/
├── .github/workflows/       # CI workflow (lint, typecheck, test:coverage, build)
├── docs/                    # Tài liệu kỹ thuật (luồng đơn guest, tài nguyên logo TEC)
├── public/                  # Tài nguyên tĩnh (branding, favicon)
├── scripts/                 # Bộ kiểm thử đơn vị (verify-*.cjs) và script đo coverage
├── src/
│   ├── app/                 # Router, providers, layouts (Storefront, Account, Admin), error pages
│   ├── components/ui/       # Các UI component cơ sở
│   ├── features/            # Các module nghiệp vụ
│   │   ├── address/         # Sổ địa chỉ
│   │   ├── admin/           # Các module quản trị (brands, categories, coupons, dashboard, inventory, orders, products, reports, returns, reviews, users)
│   │   ├── auth/            # Đăng nhập, đăng ký, Google Sign-In, hồ sơ, mật khẩu
│   │   ├── cart/            # Giỏ hàng guest/user và merge sau đăng nhập
│   │   ├── catalog/         # Danh sách, chi tiết, tìm kiếm và so sánh sản phẩm
│   │   ├── checkout/        # Thanh toán, giữ chỗ tồn kho và xác nhận đơn hàng
│   │   ├── coupons/         # Ưu đãi và chọn voucher
│   │   ├── guest-orders/    # Tra cứu và thao tác đơn khách vãng lai
│   │   ├── home/            # Trang chủ và Hero 3D
│   │   ├── orders/          # Đơn hàng của khách đã đăng nhập
│   │   ├── payment/         # Xử lý kết quả thanh toán VNPay
│   │   ├── policies/        # Trang đọc chính sách hệ thống
│   │   ├── returns/         # Tạo yêu cầu đổi trả
│   │   ├── reviews/         # Đánh giá sản phẩm (công khai & cá nhân)
│   │   └── wishlist/        # Danh sách sản phẩm yêu thích
│   ├── hooks/               # Custom hooks dùng chung
│   ├── lib/                 # Tiện ích định dạng và trợ giúp
│   └── shared/              # API client, auth guards/RBAC, config, motion, components, types, validation
├── .env.example             # Mẫu cấu hình biến môi trường
├── vercel.json              # Cấu hình SPA rewrite khi triển khai trên Vercel
└── vite.config.ts           # Cấu hình Vite (port 3000 & proxy /api, /uploads)
```

---

## Cài đặt và chạy dự án

### Yêu cầu môi trường
- **Node.js** phiên bản 20+ (CI hiện sử dụng **Node.js 24**) và `npm`.
- Dịch vụ backend Spring Boot (`ecommerce-backend`) đang chạy (mặc định tại `http://localhost:8080`).

### 1. Cài đặt dependencies
```bash
npm ci --legacy-peer-deps
```

### 2. Cấu hình biến môi trường
Tạo file `.env.development` (hoặc `.env.local`) dựa trên `.env.example`:

```env
VITE_API_BASE_URL=
VITE_BACKEND_ORIGIN=http://localhost:8080
VITE_GOOGLE_CLIENT_ID=
VITE_SHIPPING_POLICY_SLUG=shipping-policy
VITE_PAYMENT_POLICY_SLUG=payment-policy
VITE_RETURN_POLICY_SLUG=return-policy
```

| Biến môi trường | Mô tả |
|---|---|
| `VITE_API_BASE_URL` | URL gốc gọi API (để trống ở môi trường dev để dùng Vite proxy `/api` và `/uploads`; đặt URL backend đầy đủ khi deploy tách domain). |
| `VITE_BACKEND_ORIGIN` | Địa chỉ backend cho Vite dev/preview proxy (mặc định `http://localhost:8080`). |
| `VITE_GOOGLE_CLIENT_ID` | OAuth Client ID cho tính năng đăng nhập bằng Google Sign-In (tùy chọn). |
| `VITE_SHIPPING_POLICY_SLUG` | Slug của chính sách giao hàng hiển thị ở chân trang (mặc định `shipping-policy`). |
| `VITE_PAYMENT_POLICY_SLUG` | Slug của chính sách thanh toán (mặc định `payment-policy`). |
| `VITE_RETURN_POLICY_SLUG` | Slug của chính sách đổi trả (mặc định `return-policy`). |

### 3. Khởi chạy môi trường phát triển
```bash
npm run dev
```
Ứng dụng chạy cố định tại `http://localhost:3000` (khớp với `return-url` của VNPay và các liên kết xác thực/đặt lại mật khẩu từ backend). Vite tự động proxy các đường dẫn `/api` và `/uploads` sang `VITE_BACKEND_ORIGIN`.

---

## Các lệnh thường dùng

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy Vite dev server tại `http://localhost:3000` |
| `npm run build` | Kiểm tra TypeScript (`tsc -b`) và đóng gói production vào `dist/` |
| `npm run preview` | Xem trước bản build production tại `http://localhost:3000` |
| `npm run typecheck` | Kiểm tra kiểu dữ liệu TypeScript (`tsc -b`) |
| `npm run lint` | Kiểm tra quy tắc mã nguồn bằng ESLint |
| `npm test` | Chạy toàn bộ bộ kiểm thử tự động `scripts/verify-*.cjs` |
| `npm run test:coverage` | Chạy kiểm thử kèm báo cáo V8 coverage (`coverage/index.html`) |
| `npm run gen:api` | Sinh TypeScript types từ OpenAPI spec tại `http://localhost:8080/v3/api-docs` |

Ngoài ra, có thể chạy riêng từng nhóm kiểm thử theo module bằng `npm run verify:<module>` (ví dụ: `verify:auth-core`, `verify:catalog`, `verify:checkout`, `verify:guest-orders`, `verify:admin-orders`, ... — xem chi tiết trong `package.json`).

---

## Kiểm thử & Triển khai

- **CI**: GitHub Actions (`.github/workflows/auth-checks.yml`) tự động chạy `lint`, `typecheck`, `test:coverage` và `build` trên mỗi lần push hoặc pull request, đồng thời tải lên artifact báo cáo coverage.
- **Triển khai (Vercel)**: File `vercel.json` đã cấu hình rewrite toàn bộ đường dẫn về `/index.html` cho ứng dụng SPA. Khi triển khai production, cần cấu hình `VITE_API_BASE_URL` (và `VITE_GOOGLE_CLIENT_ID` nếu bật Google Sign-In) trên nền tảng hosting.

---

## Tài liệu liên quan

- [`docs/guest-orders.md`](docs/guest-orders.md) — Luồng đặt hàng và tra cứu đơn không cần tài khoản cho khách vãng lai.
- [`docs/tec-logo-assets.md`](docs/tec-logo-assets.md) — Hướng dẫn và danh mục tài nguyên logo thương hiệu TEC.
