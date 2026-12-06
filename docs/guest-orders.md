# Mua hàng và theo dõi đơn dành cho khách vãng lai

## Luồng sử dụng

- Khách đặt từ giỏ hoặc Mua ngay, nhập địa chỉ và email bắt buộc; hỗ trợ COD/VNPay.
- Giỏ được trừ đúng số lượng đã mua sau khi API thành công. Checkout giữ bản lựa chọn ban đầu để việc dọn giỏ không unmount form trước khi chuyển trang.
- Email xác nhận/cập nhật chứa mã đơn, trạng thái và liên kết `/track-order#token=...`. Token nằm trong fragment, không nằm trong query hoặc đường dẫn gửi đến server.
- Trang tra cứu xóa fragment khỏi thanh địa chỉ và yêu cầu khách bấm xác nhận. GET của công cụ quét email không tiêu thụ liên kết.
- Liên kết dùng một lần, có hiệu lực 30 phút. Sau xác nhận, backend cấp cookie HttpOnly, SameSite=Strict, hạn 30 phút, giới hạn đường dẫn cho đúng đơn.
- Khách có thể xem tiến trình, làm mới, thanh toán qua VNPay và hủy khi đơn còn PENDING/PROCESSING. Việc hoàn tiền dùng quy trình hiện có: đơn đã thanh toán chuyển PENDING_REFUND.
- Có nút kết thúc phiên. Trang tự làm mới mỗi 30 giây; nếu lỗi, ẩn thông tin đơn và cho yêu cầu liên kết mới.
- Trang `/track-order` cho nhập mã đơn và email để gửi lại liên kết. Phản hồi không tiết lộ đơn/email có tồn tại. Đơn cũ không có email cần cửa hàng xác minh hỗ trợ; không tự gán quyền bằng email tài khoản vừa đăng ký.

## Cấu trúc frontend tra cứu đơn

- `pages/GuestOrderPage.tsx`: đọc mã đơn/token trên URL và chọn màn hình tra cứu, xác nhận hoặc chi tiết.
- `components/GuestOrderLookupForm.tsx`: nhập mã đơn/email và gửi yêu cầu liên kết.
- `components/GuestOrderLinkConfirmation.tsx`: xác nhận sử dụng token và điều hướng đến đơn.
- `components/GuestOrderDetail.tsx`: hiển thị dữ liệu, nhận thao tác hủy/thanh toán/kết thúc phiên.
- `queries.ts`: các hook React Query cho từng API; quản lý polling, cập nhật cache sau hủy và xóa cache khi kết thúc phiên.
- `api.ts`: gửi HTTP request và kiểm tra dữ liệu phản hồi.
- `schemas.ts`: quy tắc dữ liệu và phân tích token từ fragment.
- `utils.ts`: kiểm tra component còn mounted và lấy thông báo lỗi.

Đọc theo thứ tự `Page → Component → queries.ts → api.ts → schemas.ts`. Các mutation không tự retry hoặc chờ mạng để gửi lại; khi truy vấn chi tiết lỗi thì dừng polling và ẩn dữ liệu cá nhân cũ.

## Backend cần chạy cùng phiên bản frontend

Các thay đổi backend nằm ở dự án `../ecommerce-backend`.

Các service tuân theo cấu trúc interface và lớp triển khai cùng package:

- `GuestOrderAccessService` / `GuestOrderAccessServiceImpl`.
- `GuestOrderService` / `GuestOrderServiceImpl`.
- `OrderNotificationService` / `OrderNotificationServiceImpl`.
- `OrderEmailDeliveryService` / `OrderEmailDeliveryServiceImpl`.

Controller, worker và các service khác inject interface. `OrderEmailWorker` là component chạy lịch, gọi `OrderEmailDeliveryService` để thực hiện nghiệp vụ gửi/dọn email.

DTO được tách thành file riêng, dùng class và Lombok theo cấu trúc dự án:

| DTO | Dữ liệu và mục đích |
| --- | --- |
| `dto/request/GuestOrderAccessLinkRequest` | Nhận `orderId` dương và `email` hợp lệ, tối đa 254 ký tự, để yêu cầu liên kết tra cứu. |
| `dto/request/GuestOrderSessionRequest` | Nhận token liên kết gồm 43 ký tự Base64 URL-safe để đổi sang phiên xem đơn. |
| `dto/request/CancelOrderRequest` | Dùng chung cho yêu cầu hủy đơn; `reason` bắt buộc, tối đa 200 ký tự. |
| `dto/response/GuestOrderSessionResponse` | Chỉ trả `orderId` sau xác thực; Java dùng Long, JSON trả chuỗi để tránh mất độ chính xác trên frontend. |
| `dto/response/OrderMessageResponse` | Trả `message` cho yêu cầu gửi liên kết và kết thúc phiên, thay cho Map. |
| `dto/internal/GuestOrderSessionGrant` | Chuyển `orderId` và token phiên từ service đến controller để tạo cookie HttpOnly. Không dùng làm HTTP response; token có `@JsonIgnore`. |

API chi tiết đơn và thanh toán tiếp tục dùng `OrderDetailUserResponse` và `OrderPaymentResponse` hiện có. Không có DTO record khai báo bên trong controller hoặc service.

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| POST | `/api/guest-orders/access-links` | `{orderId: string, email: string}`; phản hồi chung, kể cả khi bị giới hạn tần suất |
| POST | `/api/guest-orders/session` | `{token: string}`; đổi liên kết thành cookie, trả `{orderId: string}` |
| GET | `/api/guest-orders/{id}` | Chi tiết mới nhất của đúng đơn đã xác thực |
| POST | `/api/guest-orders/{id}/cancel` | `{reason: string}`; khóa dòng đơn, hoàn kho, chờ hoàn tiền nếu đã thanh toán |
| POST | `/api/guest-orders/{id}/pay` | Trả đường dẫn thanh toán VNPay cho đúng đơn chưa thanh toán |
| POST | `/api/guest-orders/{id}/logout` | Thu hồi phiên và xóa cookie |

Các yêu cầu ghi có cookie phải gửi `X-Guest-Order-Action: 1`. Frontend không gửi JWT tài khoản đến các endpoint guest, không retry POST và giữ Long ID dưới dạng chuỗi. Quyền guest không mở các API đơn hàng tài khoản.

## Cấu hình triển khai

1. Cập nhật backend và frontend cùng lúc. Nếu không dùng `spring.jpa.hibernate.ddl-auto=update`, áp dụng `src/main/resources/guest_order_schema.sql` trong backend để tạo `guest_order_tokens` và `order_email_outbox`.
2. Cấu hình `APP_FRONTEND_URL` trỏ đến frontend, `MAIL_FROM` và SMTP (`MAIL_USERNAME`, `MAIL_PASSWORD`) hoặc Brevo theo cấu hình sẵn có của backend. Không đưa giá trị bí mật vào source code.
3. Redis phải hoạt động. Giới hạn gửi lại: 10 yêu cầu/giờ/IP, tối đa một yêu cầu/phút cho cặp mã đơn/email; đổi token tối đa 30 lần/15 phút/IP. Email không khớp không được gửi.
4. Dùng proxy `/api` cùng origin với frontend, tương tự Vite hiện tại. Cookie Strict cần frontend/API cùng site; không triển khai API trên một site bên thứ ba rồi trông chờ third-party cookie. Với reverse proxy HTTPS, cấu hình forwarded headers của Spring/proxy để `request.isSecure()` phản ánh đúng HTTPS và cookie có Secure. Proxy phải loại bỏ forwarded headers không tin cậy.
5. Cho phép SPA fallback cho `/track-order` và `/track-order/:id` ở web host. CORS chỉ cho phép origin ứng dụng, không dùng wildcard credentials.

## Gửi email và vận hành

- Tạo đơn, cập nhật trạng thái/hủy từ admin/guest và callback thanh toán thành công cùng ghi sự kiện email vào database trong giao dịch đơn hàng.
- Worker chỉ đọc các sự kiện đã commit, mặc định kiểm tra mỗi 30 giây (`app.guest-orders.mail-poll-ms`). SMTP/Brevo lỗi không làm mất đơn; thử lại tối đa 10 lần với thời gian chờ tăng dần, tối đa một giờ giữa các lần.
- Token mới được tạo lúc gửi, chỉ lưu SHA-256 trong database; nội dung email/token không được ghi vào log. Gửi mail theo cơ chế at-least-once: sự cố sau khi nhà cung cấp nhận email nhưng trước khi commit có thể làm gửi trùng.
- Theo dõi các bản ghi `order_email_outbox` có `delivered_at IS NULL AND attempts >= 10`. Sau khi sửa cấu hình gửi mail, có thể reset attempts/next_attempt_at theo quy trình vận hành, hoặc khách yêu cầu liên kết mới.
- Token hết hạn quá một ngày và email đã gửi quá 30 ngày được dọn hằng ngày. Đơn cũ thiếu email không được tự động mở quyền.

## Kiểm thử

- Frontend: `npm run verify:checkout`, `npm run verify:guest-orders`, `npm test`, `npm run lint`, `npm run build`.
- Backend (Java 21): chạy các test `GuestOrderAccessServiceImplTest`, `GuestOrderServiceImplTest`, `GuestOrderControllerTest`, `OrderEmailDeliveryServiceImplTest`, `CheckoutServiceImplTest`, `OrderAdminServiceImplTest`, `VnPayServiceImplTest`.
- Nếu sandbox không cho Mockito tự attach Java agent, chạy Surefire với `-DargLine=-javaagent:<đường-dẫn-mockito-core.jar>`. Không cần sửa dependency hoặc tắt kiểm thử.
- Kiểm thử thực tế sau cấu hình môi trường: đặt guest COD/VNPay bằng email kiểm thử; nhận mail; mở link trên trình duyệt khác; kiểm tra link dùng lại/hết hạn, sai đơn, trạng thái khi admin cập nhật, hủy trước/sau khi giao, callback thanh toán và gửi lại email sau lỗi nhà cung cấp.
