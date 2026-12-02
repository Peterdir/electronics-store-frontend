# Kế hoạch bổ sung chức năng cho cửa hàng điện tử

Mục tiêu là để khách đọc được chính sách và nhận xét trước khi mua, đồng thời cho phép quản trị viên thêm hoặc cập nhật biến thể sau khi sản phẩm đã lên kệ. Hai cải tiến nhỏ về sắp xếp và điểm đánh giá được theo dõi riêng ở cuối kế hoạch.

| Thứ tự đề xuất | Hạng mục | Phạm vi | Điều kiện để bắt đầu |
|---|---|---|---|
| 1 | Trang chính sách | Frontend | Xác nhận slug và nội dung chính sách đang hoạt động |
| 2 | Đánh giá công khai theo sản phẩm | Backend → frontend | Thống nhất dữ liệu công khai và quy tắc hiển thị |
| 3 | Quản lý biến thể của sản phẩm đã tạo | Frontend, điều chỉnh backend ở bước bảo vệ tồn kho | Xác nhận cách cập nhật SKU hiện có |
| 4 | Chọn thứ tự đơn hàng và đánh giá | Frontend | Có thể thực hiện độc lập |
| 5 | Điểm đánh giá lẻ | Theo quyết định nghiệp vụ | Chốt có cho chấm nửa sao hay tiếp tục dùng sao nguyên |

## 1. Đọc chính sách giao hàng, thanh toán và đổi trả

- [ ] Kiểm tra dữ liệu của môi trường triển khai. Ghi lại slug thực tế của từng bản ghi thuộc loại `SHIPPING`, `PAYMENT`, `RETURN` có trạng thái `ACTIVE`; xác định định dạng của trường `content`. Backend hiện có `GET /api/policies/{slug}`. Tên loại chính sách không đảm bảo trùng với slug.
- [x] Tạo module `src/features/policies` gồm kiểu phản hồi, hàm gọi API, truy vấn theo slug và trang đọc. Khai báo route công khai đề xuất `/policies/:slug` trong `src/app/router.tsx`. Hiển thị tiêu đề, nội dung, ngày cập nhật. Giữ ngắt đoạn của văn bản; nếu dữ liệu chứa HTML, làm sạch HTML trước khi hiển thị.
- [x] Thêm ba liên kết có tên rõ ràng trong `src/app/layouts/StorefrontFooter.tsx`. Xử lý riêng trạng thái đang tải, lỗi kết nối có thể thử lại và 404 khi chính sách không tồn tại hoặc đã ngừng áp dụng.
- [ ] **Nghiệm thu:** Khách chưa đăng nhập mở được cả ba chính sách từ chân trang và khi truy cập URL trực tiếp. Tiêu đề, nội dung khớp bản ghi tương ứng. Thử thêm một slug sai và một chính sách đã ngừng áp dụng.

Đã kiểm tra giao diện bằng API giả lập cho văn bản, HTML, phản hồi 404 và lỗi kết nối. DOMPurify loại bỏ script, ảnh có sự kiện và liên kết JavaScript trong mẫu kiểm thử. Backend tại localhost:8081 chưa nhận kết nối khi kiểm tra dữ liệu thực tế. Ba slug mặc định là `shipping-policy`, `payment-policy`, `return-policy`; có thể đổi bằng các biến `VITE_SHIPPING_POLICY_SLUG`, `VITE_PAYMENT_POLICY_SLUG`, `VITE_RETURN_POLICY_SLUG` trong `.env.development` theo `.env.example`, rồi khởi động lại Vite. Hai mục dữ liệu và nghiệm thu thực tế vẫn chờ backend hoạt động.

## 2. Đọc đánh giá ngay trên trang chi tiết sản phẩm

Hiện trang chi tiết chỉ có `averageRating`. Lịch sử đánh giá cá nhân và danh sách dành cho quản trị viên đã có luồng riêng. Các đường dẫn Java dưới đây thuộc dự án `../ecommerce-backend`, trong package `com.ecommerce.backend`.

- [x] **Backend.** Bổ sung endpoint đề xuất `GET /api/products/{id}/reviews?page=0&size=10`. Trong `modules/review`, lọc theo sản phẩm, `isHidden = false` và `isDeleted = false` trước khi phân trang và đếm tổng. Áp dụng cùng điều kiện công khai sản phẩm như trang chi tiết. Sắp xếp theo `createdAt` rồi `id` giảm dần để thứ tự ổn định.
- [x] Tạo DTO công khai gồm ID đánh giá dạng chuỗi, số sao, nội dung, ảnh, thời điểm tạo và phản hồi của cửa hàng nếu có. Chỉ bổ sung tên hiển thị của người đánh giá khi đã thống nhất quy tắc công khai. Đối chiếu cách tính `averageRating` với tập đánh giá hiển thị. Trả trang rỗng cho sản phẩm hợp lệ chưa có đánh giá.
- [x] **Frontend.** Bổ sung truy vấn phân trang trong `src/features/reviews`, dùng khóa cache chứa ID sản phẩm và số trang. Gắn danh sách vào `src/features/catalog/pages/ProductDetailPage.tsx`. Hiển thị số sao, nhận xét, ảnh và phản hồi khi có. Lỗi tải nhận xét chỉ ảnh hưởng khu vực đánh giá để khách vẫn chọn biến thể và mua hàng được.
- [x] Sau khi người dùng sửa/xóa đánh giá hoặc quản trị viên ẩn/hiện và trả lời, làm mới truy vấn liên quan trong phiên hiện tại. Khi chuyển sang sản phẩm khác, đưa danh sách về trang đầu.
- [x] **Nghiệm thu:** Chuẩn bị hai sản phẩm và các đánh giá công khai, ẩn, đã xóa. Kiểm tra bằng khách chưa đăng nhập rằng nội dung và tổng số chỉ thuộc đúng sản phẩm, phân trang đúng, ảnh và phản hồi hiển thị đúng. Thử thêm sản phẩm chưa có đánh giá và tình huống API đánh giá trả lỗi.

Đã triển khai `getProductReviews` (`src/features/reviews/api.ts`), `useProductReviews` (`src/features/reviews/publicQueries.ts`), `ProductReviews` (`src/features/reviews/components/ProductReviews.tsx`), tích hợp vào `src/features/catalog/pages/ProductDetailPage.tsx`, bổ sung kiểm thử đơn vị tại `scripts/verify-product-reviews.cjs`, `scripts/verify-catalog.cjs` và đã xác nhận dữ liệu hiển thị đúng với backend thực tế.

## 3. Thêm SKU và sửa giá, thuộc tính của biến thể

Backend hiện ghép biến thể theo SKU trong `modules/product/service/ProductServiceImpl.java`. `PUT /api/admin/products/{id}` tạo biến thể khi gặp SKU mới. Với SKU hiện có, backend cập nhật giá, thuộc tính và cả tồn kho. Form `src/features/admin/products/editProduct.ts` hiện chỉ gửi các trường chung của sản phẩm.

- [x] Mở rộng form sửa tại `src/features/admin/products`. Tái sử dụng trường nhập biến thể từ luồng tạo sản phẩm. Cho phép thêm dòng mới với SKU, giá, thuộc tính và tồn đầu kỳ. Với dòng đã lưu, cố định SKU, chỉ cho sửa giá và thuộc tính. Giữ thao tác bật/ngừng bán hiện có.
- [x] Khi lưu, gửi các trường chung mà API yêu cầu và chỉ đưa biến thể mới hoặc đã sửa vào `variants`. Nếu chỉ sửa thông tin chung, bỏ trường `variants`. Kiểm tra SKU trống, SKU trùng sau khi bỏ khoảng trắng, giá âm, tồn đầu kỳ âm hoặc không nguyên. Giữ nguyên kiểu của các thuộc tính cũ khi người dùng không sửa chúng.
- [x] **Bảo vệ số tồn khi cập nhật.** DTO hiện bắt buộc `stock`. Nếu gửi lại số tồn lúc mở form, thao tác sửa giá có thể ghi đè thay đổi do bán hàng hoặc điều chỉnh kho. Phương án đề xuất là cho phép bỏ `stock` khi cập nhật SKU hiện có: backend chỉ ghi tồn khi trường này được gửi, vẫn yêu cầu tồn đầu kỳ cho SKU mới và giữ tương thích với yêu cầu cũ có `stock`. Triển khai và kiểm thử thay đổi hợp đồng này trước khi phát hành form sửa.
- [x] Sau khi lưu thành công, tải lại chi tiết quản trị và làm mới dữ liệu sản phẩm liên quan. Khi API báo SKU trùng hoặc dữ liệu không hợp lệ, giữ nội dung đang nhập để người dùng sửa.
- [ ] **Nghiệm thu:** Thêm một SKU rồi mở lại sản phẩm để kiểm tra. Sửa giá và một thuộc tính của SKU cũ, xác nhận các SKU khác giữ nguyên. Mở form, thay đổi tồn kho ở phiên khác, sau đó lưu giá và kiểm tra tồn mới vẫn đúng. Xác nhận khách chọn được biến thể mới đang bán với đúng giá.

Đã cập nhật backend (`AdminProductVariantRequest.java`, `ProductVariantRepository.java`, `ProductServiceImpl.java`) để từ chối gửi `stock` khi cập nhật SKU đã tồn tại (tránh ghi đè số tuyệt đối), bắt buộc tồn đầu kỳ cho SKU mới và chặn SKU trống/trùng (gồm trùng không phân biệt hoa/thường trong DB); đồng thời bổ sung khóa dòng `PESSIMISTIC_WRITE` (`InventoryRepository.findByIdForUpdate`) cho `InventoryServiceImpl.adjustStock` để đồng bộ với luồng checkout. Ở frontend, đã mở rộng `editProduct.ts`, `types.ts`, `schemas.ts`, `ProductField.tsx`, `VariantFields.tsx` (`EditVariantFields`), `EditProductForm.tsx` và `queries.ts`; chạy kiểm thử đơn vị ở cả backend và frontend đều pass, chờ nghiệm thu thực tế trên môi trường chạy.

## 4. Cho phép chọn thứ tự danh sách

- [ ] Trong `src/features/orders/pages/OrdersPage.tsx`, thêm lựa chọn “Mới nhất” và “Cũ nhất”, ánh xạ sang `sortBy=createdAt` và `direction=desc|asc`. Mở rộng kiểu tham số hiện cố định ở `desc`.
- [ ] Trong `src/features/admin/reviews`, thay giá trị cố định `sort=createdAt,desc` bằng lựa chọn tương ứng của quản trị viên. Giữ mặc định mới nhất trên cả hai màn hình.
- [ ] **Nghiệm thu:** Đổi thứ tự khi đang ở trang sau sẽ trở về trang đầu, vẫn giữ bộ lọc trạng thái đơn hoặc bộ lọc sản phẩm/số sao. Kiểm tra thứ tự với các bản ghi khác ngày và xác nhận tải lại URL giữ nguyên lựa chọn.

## 5. Chốt quy tắc điểm đánh giá lẻ

- [ ] Kiểm tra dữ liệu hiện có và xác nhận quy tắc chấm điểm. Backend hiện nhận kiểu `Double` từ 1 đến 5, frontend chỉ cho chọn sao nguyên. Điểm trung bình vẫn có thể là số lẻ dù từng đánh giá dùng sao nguyên.
- [ ] Nếu chọn **bước 0,5 sao**, thống nhất kiểm tra bước điểm ở backend khi tạo/sửa và ở `src/features/reviews/schemas.ts`. Cập nhật bộ chọn sao, bộ lọc quản trị và cách hiển thị điểm trên thẻ đánh giá. Nếu giữ **sao nguyên**, giữ bộ chọn hiện tại và thống nhất kiểm tra phía backend. Với cả hai phương án, xác định cách hiển thị dữ liệu cũ nằm ngoài bước điểm đã chọn trước khi áp dụng quy tắc ghi mới.
- [ ] **Nghiệm thu:** Chạy cùng bộ giá trị qua form và API, gồm 1, 4,5, 4,25 và 5. Kết quả chấp nhận/từ chối phải khớp quy tắc đã chọn. Đánh giá cũ vẫn đọc được và điểm trung bình vẫn hiển thị đúng.

## Kiểm tra trước khi bàn giao

- [ ] Bổ sung ca hồi quy cho lọc đánh giá công khai, phân trang và cập nhật SKU khi tồn kho thay đổi. Tại backend, chạy `.\mvnw.cmd test`.
- [ ] Tại frontend, cập nhật các bài kiểm tra catalog, reviews và admin product edit tương ứng với hành vi mới. Chạy `npm test`, `npm run lint` và `npm run build`.
- [ ] Chạy nghiệm thu tích hợp trên cùng môi trường bằng ba vai trò: khách chưa đăng nhập đọc chính sách/đánh giá, khách có đơn hàng sắp xếp đơn và quản trị viên quản lý biến thể/đánh giá. Ghi kết quả từng mục cùng các slug thực tế và quyết định về bước điểm.
