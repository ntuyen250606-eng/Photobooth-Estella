# Estella Photobooth

Website tiếng Việt của Estella Photobooth, có chụp ảnh online, ba khung ảnh và tải dải ảnh PNG. Ảnh chụp được xử lý ngay trong trình duyệt.

## Xem trên máy

Chạy lệnh sau từ thư mục dự án rồi mở [bản xem thử](http://localhost:8000).

```sh
python -m http.server 8000 --bind localhost
```

Tính năng chụp ảnh cần trình duyệt có quyền truy cập máy ảnh. Dùng `localhost` khi thử trên máy hoặc HTTPS khi đã xuất bản.

## Đăng lên GitHub Pages

1. Đưa toàn bộ tệp của website lên nhánh `main` của repository, gồm cả `.nojekyll` và các tệp ảnh.
2. Trong repository, mở **Settings → Pages**. Chọn **Deploy from a branch**, nhánh **main** và thư mục **/(root)**, rồi nhấn **Save**.
3. Sau khi triển khai thành công, mở địa chỉ hiển thị ở **Settings → Pages**.

[Hướng dẫn GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Cập nhật thông tin liên hệ

Mở `site.js` rồi điền `address`, `facebook`, `tiktok` và `phone` trong mục `contact`. Nhập liên kết Facebook và TikTok đầy đủ, bắt đầu bằng `https://`. Ô trống sẽ hiển thị “Sẽ cập nhật”.
