-- Du lieu chinh sach cho MySQL 8, database ecommerce_db.
-- Mo file voi UTF-8 va chon dung database truoc khi chay toan bo script.
-- Noi dung la ban de xuat de chu cua hang review va ap dung.
-- Lenh ALTER mo rong content tu VARCHAR(255) thanh LONGTEXT.
-- MySQL tu commit DDL, nen ALTER nam truoc transaction them du lieu.
-- Khi chay lai, chi them slug chua ton tai, giu nguyen chinh sach da co.
-- Ba ID ben duoi duoc danh rieng cho cac ban ghi seed trong bang policies.

USE `ecommerce_db`;
SET NAMES utf8mb4;

ALTER TABLE `policies` MODIFY COLUMN `content` LONGTEXT NULL;

START TRANSACTION;

INSERT INTO `policies`
    (`id`, `title`, `slug`, `type`, `status`, `content`, `created_at`, `updated_at`)
SELECT
    seed.id, seed.title, seed.slug, seed.type, 'ACTIVE', seed.content,
    UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)
FROM (
    SELECT
        1850000000000009001 AS id,
        'Chính sách giao hàng' AS title,
        'shipping-policy' AS slug,
        'SHIPPING' AS type,
        CONCAT(
            '<p>Electronics Store công bố phương thức giao nhận, chi phí vận chuyển và hướng dẫn nhận hàng để khách hàng chủ động theo dõi đơn mua sắm. Thông tin người nhận và phương thức giao hàng được xác nhận tại bước đặt hàng.</p>',
            '<h2>1. Thông tin nhận hàng</h2>',
            '<p>Khách hàng vui lòng cung cấp chính xác họ tên, số điện thoại và địa chỉ nhận hàng, bao gồm tỉnh hoặc thành phố, quận hoặc huyện, phường hoặc xã và địa chỉ chi tiết. Thông tin đầy đủ giúp cửa hàng và đơn vị vận chuyển liên hệ, giao hàng đúng người nhận.</p>',
            '<p>Trước khi hoàn tất đặt hàng, vui lòng kiểm tra sản phẩm, phiên bản, số lượng và địa chỉ. Nếu cần điều chỉnh sau khi đặt hàng, hãy liên hệ cửa hàng kèm mã đơn. Khả năng điều chỉnh phụ thuộc vào giai đoạn xử lý và tình trạng bàn giao hàng cho đơn vị vận chuyển.</p>',
            '<h2>2. Phương thức và phí vận chuyển</h2>',
            '<table><thead><tr><th>Phương thức</th><th>Phí vận chuyển</th></tr></thead><tbody><tr><td>Giao hàng tiêu chuẩn</td><td>30.000 đồng/đơn hàng</td></tr><tr><td>Giao hàng nhanh</td><td>55.000 đồng/đơn hàng</td></tr></tbody></table>',
            '<p>Khách hàng lựa chọn phương thức giao hàng tại trang thanh toán. Phí vận chuyển được thể hiện riêng trong tổng giá trị đơn hàng trước khi xác nhận. Khi cửa hàng cập nhật biểu phí, mức phí của từng đơn được xác định theo thông tin đã hiển thị và được xác nhận lúc đặt hàng.</p>',
            '<h2>3. Xử lý đơn và thời gian giao nhận</h2>',
            '<p>Cửa hàng tiếp nhận đơn và kiểm tra thông tin đặt hàng, tình trạng thanh toán cùng khả năng đáp ứng sản phẩm trước khi chuyển sang các bước xử lý tiếp theo. Khách hàng có tài khoản có thể xem tiến độ tại mục Đơn hàng của tôi.</p>',
            '<p>Thời gian giao nhận phụ thuộc vào địa chỉ nhận hàng, phương thức vận chuyển và điều kiện thực tế. Trường hợp cần xác nhận lịch giao, khách hàng vui lòng liên hệ cửa hàng kèm mã đơn. Các tình huống như thời tiết bất lợi, gián đoạn giao thông, ngày lễ hoặc không liên hệ được người nhận có thể làm thay đổi lịch giao dự kiến.</p>',
            '<h2>4. Kiểm tra khi nhận hàng</h2>',
            '<ul><li>Đối chiếu tên người nhận, mã đơn và số tiền cần thanh toán với thông tin đơn hàng.</li><li>Kiểm tra tình trạng bao bì và ghi nhận dấu hiệu rách, móp, ẩm ướt hoặc niêm phong bất thường.</li><li>Khi phát hiện bất thường, chụp ảnh và thông báo sớm cho cửa hàng để phối hợp xác minh. Việc mở kiểm tra sản phẩm tại thời điểm giao nhận thực hiện theo quy trình của đơn vị vận chuyển.</li><li>Giữ lại bao bì, phụ kiện và thông tin mua hàng để thuận tiện đối chiếu khi cần hỗ trợ.</li></ul>',
            '<h2>5. Giao hàng chưa thành công</h2>',
            '<p>Nếu người nhận vắng mặt, số điện thoại không liên lạc được hoặc địa chỉ chưa đủ thông tin, khách hàng vui lòng phối hợp xác nhận lại lịch và địa điểm nhận. Việc giao lại, hoàn hàng hoặc chi phí phát sinh cần được cửa hàng trao đổi với khách hàng theo tình huống cụ thể.</p>',
            '<h2>6. Hỗ trợ sau giao nhận</h2>',
            '<p>Đối với giao sai sản phẩm, thiếu phụ kiện, hư hỏng hoặc sản phẩm không hoạt động, vui lòng tham khảo <a href="/policies/return-policy">Chính sách đổi trả</a> và gửi thông tin để cửa hàng xem xét. Khi liên hệ, hãy cung cấp mã đơn, sản phẩm gặp vấn đề và hình ảnh liên quan nếu có.</p>'
        ) AS content

    UNION ALL

    SELECT
        1850000000000009002,
        'Chính sách thanh toán',
        'payment-policy',
        'PAYMENT',
        CONCAT(
            '<p>Electronics Store hỗ trợ thanh toán khi nhận hàng và thanh toán trực tuyến qua VNPay. Khách hàng kiểm tra phương thức, số tiền và thông tin đơn trước khi thực hiện thanh toán.</p>',
            '<h2>1. Giá trị thanh toán</h2>',
            '<p>Đơn vị tiền tệ được sử dụng là Đồng Việt Nam (VND). Tổng giá trị đơn được xác định từ tiền sản phẩm cộng phí vận chuyển và trừ khoản giảm giá hợp lệ. Các khoản này được thể hiện tại bước đặt hàng và trong thông tin đơn hàng.</p>',
            '<p>Mã ưu đãi được kiểm tra theo điều kiện áp dụng, thời gian hiệu lực và giới hạn sử dụng. Khách hàng vui lòng kiểm tra mức giảm đã được hệ thống chấp nhận trước khi xác nhận đặt hàng.</p>',
            '<h2>2. Thanh toán khi nhận hàng (COD)</h2>',
            '<p>Với phương thức COD, khách hàng thanh toán số tiền cần thu khi nhận hàng theo thông tin đơn hàng. Vui lòng đối chiếu số tiền với đơn đã đặt và phối hợp với đơn vị giao nhận để hoàn tất giao hàng.</p>',
            '<p>Nếu số tiền được yêu cầu khác với thông tin đơn, hãy liên hệ cửa hàng để xác minh trước khi thanh toán. Giữ lại thông tin hoặc chứng từ giao nhận để thuận tiện tra soát khi cần.</p>',
            '<h2>3. Thanh toán trực tuyến qua VNPay</h2>',
            '<ol><li>Chọn VNPay tại bước thanh toán và xác nhận thông tin đặt hàng.</li><li>Thực hiện giao dịch tại trang thanh toán được chuyển đến. Các lựa chọn thanh toán cụ thể phụ thuộc vào giao diện VNPay tại thời điểm thực hiện.</li><li>Sau khi hoàn tất, quay lại cửa hàng và kiểm tra kết quả thanh toán cùng trạng thái đơn hàng.</li></ol>',
            '<p>Liên kết thanh toán có thời hạn sử dụng. Nếu liên kết hết hạn hoặc giao dịch chưa thành công, khách hàng có tài khoản có thể mở chi tiết đơn và sử dụng chức năng thanh toán khi hệ thống còn cho phép.</p>',
            '<h2>4. Xác nhận và tra soát giao dịch</h2>',
            '<p>Kết quả thanh toán được xác định theo dữ liệu xác nhận từ cổng thanh toán và trạng thái cập nhật trên hệ thống. Trong trường hợp tài khoản đã bị trừ tiền nhưng đơn chưa hiển thị thanh toán thành công, khách hàng vui lòng lưu mã giao dịch, thời điểm, số tiền và mã đơn, sau đó liên hệ cửa hàng để đối chiếu trước khi thực hiện thêm giao dịch.</p>',
            '<p>Thời gian xử lý tra soát phụ thuộc vào thông tin xác minh và quá trình phối hợp với đơn vị thanh toán. Cửa hàng sẽ trao đổi hướng xử lý dựa trên kết quả đối chiếu thực tế.</p>',
            '<h2>5. Bảo vệ thông tin thanh toán</h2>',
            '<ul><li>Kiểm tra địa chỉ trang thanh toán trước khi nhập thông tin.</li><li>Giữ bí mật mật khẩu, mã PIN, mã OTP và thông tin xác thực của tài khoản thanh toán.</li><li>Khi gửi thông tin để tra soát, chỉ cung cấp dữ liệu cần thiết và che thông tin tài khoản hoặc thẻ không liên quan.</li><li>Lưu thông tin giao dịch thành công để đối chiếu với đơn hàng.</li></ul>',
            '<h2>6. Hủy đơn, trả hàng và đối soát tiền</h2>',
            '<p>Khách hàng có tài khoản có thể gửi yêu cầu hủy bằng thao tác được hiển thị trên đơn hàng khi đơn còn đủ điều kiện. Nếu cần xử lý khoản tiền đã thanh toán hoặc khoản thanh toán liên quan đến trả hàng, cửa hàng sẽ đối chiếu tình trạng đơn, giao dịch và kết quả xét duyệt trước khi thống nhất phương án với khách hàng.</p>',
            '<p>Đối với yêu cầu trả hàng, vui lòng xem <a href="/policies/return-policy">Chính sách đổi trả</a>. Các thông tin về số tiền, hình thức và thời điểm xử lý được xác nhận theo từng trường hợp sau khi kiểm tra.</p>'
        )

    UNION ALL

    SELECT
        1850000000000009003,
        'Chính sách đổi trả',
        'return-policy',
        'RETURN',
        CONCAT(
            '<p>Electronics Store tiếp nhận yêu cầu trả hàng để xem xét các vấn đề phát sinh với sản phẩm đã giao. Khách hàng vui lòng cung cấp thông tin đúng sản phẩm, số lượng và tình trạng thực tế để cửa hàng kiểm tra, phản hồi phương án xử lý.</p>',
            '<h2>1. Thời hạn gửi yêu cầu</h2>',
            '<p>Khách hàng có tài khoản có thể gửi yêu cầu trả hàng cho đơn đã giao trong thời hạn 7 ngày kể từ mốc giao hàng được hệ thống ghi nhận. Hạn gửi yêu cầu được hệ thống xác định theo từng đơn. Khách hàng nên gửi yêu cầu ngay khi phát hiện vấn đề để thuận tiện kiểm tra.</p>',
            '<p>Khách mua hàng chưa có tài khoản hoặc cần hỗ trợ với trường hợp không thao tác được trên giao diện vui lòng liên hệ cửa hàng, cung cấp mã đơn và thông tin mua hàng để được hướng dẫn.</p>',
            '<h2>2. Các trường hợp tiếp nhận xem xét</h2>',
            '<ul><li>Sản phẩm bị lỗi hoặc không hoạt động.</li><li>Sản phẩm bị hư hỏng, móp méo hoặc vỡ.</li><li>Giao sai sản phẩm hoặc phiên bản.</li><li>Sản phẩm không đúng mô tả.</li><li>Thiếu phụ kiện hoặc bộ phận đi kèm.</li><li>Sản phẩm có dấu hiệu đã qua sử dụng.</li></ul>',
            '<p>Mỗi yêu cầu được xem xét dựa trên thông tin đơn hàng, bằng chứng được cung cấp và kết quả kiểm tra sản phẩm khi cần thiết.</p>',
            '<h2>3. Thông tin và bằng chứng</h2>',
            '<ul><li>Chọn đúng sản phẩm và số lượng cần trả; số lượng yêu cầu không vượt quá số lượng đã mua của dòng hàng tương ứng.</li><li>Chọn lý do và mô tả rõ biểu hiện, thời điểm phát hiện cùng tình trạng sản phẩm.</li><li>Đối với sản phẩm lỗi hoặc không hoạt động, hoặc bị hư hỏng, móp méo hay vỡ, cần đính kèm ít nhất một ảnh thể hiện vấn đề.</li><li>Mỗi yêu cầu hỗ trợ tối đa 5 ảnh. Vui lòng sử dụng JPG, JPEG, PNG hoặc WebP với dung lượng tối đa 5 MiB mỗi ảnh.</li><li>Giữ lại sản phẩm, phụ kiện, bao bì và thông tin mua hàng để phục vụ kiểm tra. Trao đổi với cửa hàng trước khi gửi hàng về.</li></ul>',
            '<h2>4. Cách gửi yêu cầu trên website</h2>',
            '<ol><li>Đăng nhập tài khoản đã đặt hàng và mở mục Đơn hàng của tôi.</li><li>Mở chi tiết đơn đã giao, chọn sản phẩm còn đủ điều kiện trả hàng và thao tác gửi yêu cầu.</li><li>Điền số lượng, lý do, mô tả và ảnh minh chứng theo hướng dẫn, sau đó kiểm tra thông tin trước khi gửi.</li><li>Theo dõi trạng thái yêu cầu trong thông tin đơn hàng và phối hợp cung cấp thêm thông tin nếu cửa hàng cần xác minh.</li></ol>',
            '<p>Mỗi dòng sản phẩm trong đơn hiện tiếp nhận một yêu cầu trả hàng. Khách hàng vui lòng kiểm tra đầy đủ số lượng cần trả trước khi gửi. Nếu cần bổ sung hoặc điều chỉnh sau khi đã gửi, hãy liên hệ cửa hàng kèm mã đơn.</p>',
            '<h2>5. Xét duyệt và xử lý</h2>',
            '<p>Yêu cầu mới được ghi nhận ở trạng thái chờ xử lý. Cửa hàng kiểm tra thông tin và phản hồi kết quả chấp thuận hoặc từ chối. Nếu từ chối, lý do được ghi nhận để khách hàng có thể đối chiếu và trao đổi thêm.</p>',
            '<p>Khi yêu cầu được chấp thuận, cửa hàng sẽ phối hợp hướng dẫn việc tiếp nhận sản phẩm và thống nhất phương án xử lý phù hợp. Nếu có đổi sản phẩm hoặc hoàn tiền, phương án cụ thể phụ thuộc vào kết quả xác minh, tình trạng hàng và giao dịch liên quan, đồng thời cần được xác nhận với khách hàng.</p>',
            '<h2>6. Chi phí và hướng dẫn gửi hàng</h2>',
            '<p>Cách thức gửi hàng, bên chịu chi phí vận chuyển và các khoản xử lý liên quan được cửa hàng trao đổi trước theo nguyên nhân, kết quả xác minh và phương án đã thống nhất. Khách hàng vui lòng đóng gói phù hợp để bảo vệ sản phẩm và giữ lại thông tin vận chuyển khi gửi hàng.</p>',
            '<h2>7. Hỗ trợ và thông tin liên quan</h2>',
            '<p>Khi cần hỗ trợ, vui lòng cung cấp mã đơn, tên sản phẩm, số lượng và mô tả vấn đề. Thông tin giao dịch liên quan được đối chiếu theo <a href="/policies/payment-policy">Chính sách thanh toán</a>; thông tin giao nhận được trình bày tại <a href="/policies/shipping-policy">Chính sách giao hàng</a>.</p>'
        )
) AS seed
WHERE NOT EXISTS (
    SELECT 1 FROM `policies` AS existing WHERE existing.slug = seed.slug
);

COMMIT;

-- Kiem tra ket qua. Moi slug can co dung mot ban ghi ACTIVE.
SELECT `id`, `title`, `slug`, `type`, `status`,
       CHAR_LENGTH(`content`) AS `content_length`, `updated_at`
FROM `policies`
WHERE `slug` IN ('shipping-policy', 'payment-policy', 'return-policy')
ORDER BY `id`;

-- Cau hinh entity backend de giu kieu du lieu khi Hibernate cap nhat schema:
-- Trong Policy.java, them @Column(columnDefinition = "LONGTEXT") tren content.
