# Backend LuxDiamond (ASP.NET Core .NET 8 + MySQL)

Cơ sở dữ liệu: MySQL hoặc MariaDB (đi kèm XAMPP), xem và quản lý bằng phpMyAdmin.
Backend đã build thành công. Cần cấu hình MySQL trên máy chạy ứng dụng để kiểm tra các luồng dữ liệu thực tế.

## Chạy lần đầu
1. Mở XAMPP, bấm Start cho Apache và MySQL.
2. Vào http://localhost/phpmyadmin, chọn tab **Import** và chạy tệp [`database/luxdiamond.sql`](../database/luxdiamond.sql) để tạo database cùng các bảng.
3. Trong `backend/RestaurantApi/appsettings.json`, cấu hình `ConnectionStrings:Default` cho đúng máy và đặt `Jwt:Key` thành chuỗi bí mật ngẫu nhiên tối thiểu 32 ký tự. Không commit file cấu hình có thông tin bí mật.
4. Chạy:
   ```
   dotnet restore backend\RestaurantApi\RestaurantApi.csproj
   dotnet run --project backend\RestaurantApi\RestaurantApi.csproj
   ```
5. Mở http://localhost:5000/ để dùng website; kiểm tra database tại http://localhost:5000/api/health. Swagger: http://localhost:5000/swagger

Ứng dụng tự tạo bảng và dữ liệu dùng thử khi chạy lần đầu (không cần nhập tệp SQL). Frontend được phục vụ cùng nguồn với API; khi publish, nội dung `index.html` và `luxdiamond-html/` được đưa vào `wwwroot`.

Tài khoản mẫu (chỉ để thử, phải đổi khi triển khai thật):
- admin@luxdiamond.example / Admin@123 (Quản trị viên)
- staff@luxdiamond.example / Staff@123 (Nhân viên)
- khach@luxdiamond.example / Khach@123 (Khách hàng)

## Các bảng
Users, Categories, MenuItems, DiningTables, Reservations, Orders, OrderItems, Promotions, MemberTiers.

## API
Lỗi trả về dạng `{ "message": "..." }`. Thời gian là UTC (có hậu tố Z), ngày theo giờ Việt Nam (UTC+7).

| Phương thức | Đường dẫn | Quyền |
|---|---|---|
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | công khai |
| GET | /api/auth/me | đã đăng nhập |
| PUT | /api/auth/profile, /api/auth/password; DELETE /api/auth/me (vô hiệu hóa tài khoản khách hàng) | đã đăng nhập |
| GET | /api/categories, /api/menu-items (lọc categoryId, search, featured) | công khai |
| POST, PUT, DELETE | /api/menu-items | Nhân viên, Quản trị viên |
| POST, PUT, DELETE | /api/categories | Quản trị viên |
| GET | /api/tables/availability?start=...&guests=... | công khai |
| GET, POST, PUT, DELETE, PATCH `{id}/status` | /api/tables | Nhân viên, Quản trị viên |
| POST | /api/reservations (kiểm tra tương lai, giờ mở cửa 10:00 đến 21:30, đủ chỗ, không trùng lịch) | đã đăng nhập |
| GET | /api/reservations/mine | đã đăng nhập |
| PATCH | /api/reservations/{id}/cancel (chỉ khi chưa đến giờ) | chủ lượt đặt |
| GET, PATCH `{id}/status` | /api/reservations | Nhân viên, Quản trị viên |
| POST | /api/orders (tại chỗ, mang đi, giao hàng; tự tính giảm theo hạng và mã) | đã đăng nhập |
| GET | /api/orders/mine | đã đăng nhập |
| PATCH | /api/orders/{id}/cancel (chỉ khi chờ xác nhận) | chủ đơn |
| GET, PATCH `{id}/status` | /api/orders | Nhân viên, Quản trị viên |
| GET | /api/promotions/check?code=... | đã đăng nhập |
| GET, POST, PUT, DELETE | /api/promotions | Quản trị viên |
| GET | /api/member-tiers | công khai |
| PUT | /api/member-tiers | Quản trị viên |
| GET | /api/member/me | đã đăng nhập |
| GET, PATCH `{id}/role`, PATCH `{id}/active` | /api/users | Quản trị viên |
| GET | /api/stats/summary | Quản trị viên |

Token đăng nhập (JWT) nằm trong cookie HttpOnly `access_token`, mật khẩu băm bằng BCrypt.

## Quy tắc đã kiểm tra ở backend (khớp bảng validation)
- Số: giá món lớn hơn 0, số lượng mỗi món từ 1 đến 20, số khách từ 1 đến 20, phần trăm giảm từ 0 đến 100.
- Chuỗi: họ tên chỉ chữ cái và khoảng trắng, email dạng ten@tenmien.com, số điện thoại đúng 10 chữ số, mật khẩu tối thiểu 8 ký tự, độ dài tối đa các trường.
- Ngày: thời gian đặt bàn ở tương lai và trong giờ mở cửa, ngày bắt đầu khuyến mãi không sau ngày kết thúc.
- Tuổi: ngày sinh hợp lệ, từ 16 tuổi trở lên mới tạo được tài khoản.

Frontend gọi các API cho xác thực, hồ sơ, thực đơn, đặt món, đặt bàn, lịch sử, quản trị, khuyến mãi, hạng thành viên và thống kê. Giỏ món trước khi đặt vẫn được giữ tạm trong trình duyệt. Thanh toán Online hiện là lựa chọn thử nghiệm, chưa tích hợp cổng VNPAY/MoMo.
