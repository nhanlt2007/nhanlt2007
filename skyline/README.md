# Sài Gòn trên GitHub

[Đổi giờ và xem thử mùa lễ](https://nhanlt2007.github.io/nhanlt2007/#saigon)

README dùng GIF lặp 12 giây. GitHub Actions kiểm tra giờ Việt Nam vào phút 03, 23 và 43. Khi cảnh đổi, workflow thay tệp sky.gif trên nhánh profile-sky và giữ nguyên biểu đồ ngôn ngữ. GitHub có thể chạy lịch muộn hoặc lưu tạm ảnh cũ. Tải lại trang để xem ảnh mới. Có thể chạy thủ công Saigon skyline từ Actions.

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
