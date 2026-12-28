# Sài Gòn trên GitHub

[Đổi giờ và xem thử mùa lễ](https://nhanlt2007.github.io/nhanlt2007/#saigon)

README dùng GIF lặp 12 giây. Workflow Saigon skyline chọn trực tiếp đường dẫn theo buổi và mùa trong docs/sky. Mỗi cảnh có URL riêng để tránh dùng lại ảnh cũ. Lịch UTC kiểm tra lúc phút 02 ở các mốc đổi cảnh, sau đó vào phút 13, 33 và 53 mỗi giờ. Lịch danh mục cũng đồng bộ cả hai mục hai lần mỗi ngày. Actions có thể chạy muộn hoặc bỏ lượt. Trang hồ sơ đang mở cần tải lại để lấy README mới. Có thể chạy [Saigon skyline](https://github.com/nhanlt2007/nhanlt2007/actions/workflows/sky.yml) thủ công khi cần.

## Danh mục tự cập nhật

Kho công khai thuộc tài khoản được lấy qua tất cả các trang API. Kho hồ sơ chứa hai phòng thí nghiệm nên hai mục này xuất hiện riêng. Mỗi kho mới tự có tên, mô tả và liên kết. Không cần tạo thẻ. Trang danh mục lấy dữ liệu mới mỗi lần mở, có bản lưu dự phòng khi GitHub giới hạn truy cập.

Mở [Chọn dự án](https://nhanlt2007.github.io/nhanlt2007/projects.html#chon) để chọn thứ tự, lưu trong trình duyệt hoặc chia sẻ đường dẫn. Muốn áp dụng công khai, sao chép danh sách và thay nội dung [docs/pins.json](../docs/pins.json) trên nhánh main. Có thể thêm chủ đề `featured` ngay trong GitHub của một kho để ưu tiên nó. Các mục còn lại xếp theo lần đẩy mã gần nhất. Tùy chọn trong docs/collection.json chỉ bổ sung nội dung tiếng Việt, hình theo chủ đề và demo cho những mục đã biên tập.

## Tùy chỉnh danh mục

Tên, mô tả, liên kết và biểu tượng dùng chung bộ quy tắc trong [directory.mjs](../docs/directory.mjs). GitHub Actions sinh biểu tượng trong docs/icons. Trình duyệt vẽ từ cùng một mẫu khi mở danh mục. Dự án mới không cần thêm vào tệp cấu hình.

- Đưa lên đầu bằng topic `featured` hoặc sửa [pins.json](../docs/pins.json).
- Ẩn khỏi danh mục bằng topic `profile-hidden`. Kho vẫn công khai trên GitHub.
- Với kho mới, dùng tên, Topics, mô tả và ngôn ngữ để chọn hình. Có thể chỉ định bằng topic `profile-vision`, `profile-finance`, `profile-agents`, `profile-search`, `profile-ml`, `profile-data`, `profile-math` hoặc `profile-systems`.
- Tùy chỉnh tên hiển thị, tóm tắt, mô tả, liên kết demo hoặc theme trong [collection.json](../docs/collection.json). Cấu hình này ưu tiên hơn dữ liệu tự nhận diện. Topic chỉ định biểu tượng được ưu tiên cao nhất.
- Tên không khớp chủ đề nào dùng biểu đồ cột riêng trong danh sách và đường chân trời ở bản xem lớn. Đổi tên hay chuyển riêng tư sẽ loại hàng cũ sau lần đồng bộ thành công. Không nhập thông tin nhạy cảm vào mô tả công khai.

Thanh chọn dự án và các nút mũi tên chạy trên toàn bộ kết quả tìm kiếm hoặc lọc. Với bản xem thử GIF trong docs/showcase, trường preview chỉ cần tên tệp. Khi giảm chuyển động, ảnh đại diện tĩnh thay GIF. Nếu thiếu ảnh, thẻ tự quay về biểu tượng của dự án.

## Đồng hồ tương tác

Trên trang 3D, trình duyệt dùng Asia/Ho_Chi_Minh để cập nhật vị trí mặt trời, mặt trăng và vệt sáng mỗi phút. Kéo thanh thời gian để xem thử. Nút Giờ hiện tại khôi phục cả giờ và mùa lễ. Trang dừng hoạt ảnh khi ra ngoài màn hình và tôn trọng tùy chọn giảm chuyển động.

| Giờ bắt đầu | Cảnh |
|---|---|
| 05:00 | Bình minh |
| 07:00 | Sáng |
| 10:00 | Giữa ngày |
| 15:00 | Chiều |
| 17:00 | Hoàng hôn |
| 19:00 | Đêm |

Từ 20 đến 30/12 có tuyết, người tuyết và cây thông. Từ 31/12 đến hết 2/1 và ngày 2/9 có pháo hoa. Mèo và cá heo xuất hiện quanh năm.

## Dựng lại 18 cảnh

Dùng Node.js 22 trở lên, chạy tại thư mục gốc. Lịch và bộ vẽ dùng chung cho cả GIF và Canvas. Sau khi sửa mã, dựng lại các GIF trước khi commit.

```sh
npm install --no-save --no-package-lock sharp@0.35.5
node skyline/render.mjs
node --test skyline/*.test.mjs
```
