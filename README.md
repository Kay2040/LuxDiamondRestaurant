# LuxDiamond

Website nhà hàng dùng giao diện HTML/CSS/JavaScript, backend ASP.NET Core .NET 8 và MySQL/MariaDB.

## Khởi động trên máy Windows

### Chuẩn bị lần đầu

1. Cài [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0) và XAMPP (hoặc MySQL/MariaDB).
2. Mở XAMPP Control Panel và bấm **Start** ở dòng **MySQL**.
3. Mở phpMyAdmin tại `http://localhost/phpmyadmin`, chọn **Import**, rồi chọn [`database/luxdiamond.sql`](database/luxdiamond.sql) để tạo database và các bảng.
4. Mở `backend/RestaurantApi/appsettings.json`, kiểm tra `ConnectionStrings:Default` trỏ tới MySQL đang chạy và đặt `Jwt:Key` thành chuỗi bí mật riêng, tối thiểu 32 ký tự. Không đưa thông tin kết nối hoặc khóa bí mật lên GitHub.
5. Mở terminal PowerShell tại thư mục gốc dự án và cài dependencies:

   ```powershell
   dotnet restore backend\RestaurantApi\RestaurantApi.csproj
   ```

### Chạy website

1. Trong PowerShell tại thư mục gốc dự án, chạy backend:

   ```powershell
   dotnet run --project backend\RestaurantApi\RestaurantApi.csproj
   ```

2. Đợi thông báo ứng dụng đang lắng nghe tại `http://localhost:5000`, rồi mở địa chỉ đó trong trình duyệt.
3. Kiểm tra kết nối database tại `http://localhost:5000/api/health.
4. Để tắt website, quay lại cửa sổ PowerShell đang chạy backend và nhấn `Ctrl+C`.

## Deploy lên Render bằng Docker

1. Đẩy mã nguồn lên GitHub, sau đó trên Render chọn **New > Web Service** và kết nối repository.
2. Chọn runtime **Docker**, Dockerfile tại `./Dockerfile`, Docker context là thư mục gốc repository, rồi tạo service.
3. Trong **Environment** của service, thêm:
   - `ConnectionStrings__Default`: connection string MySQL được cấp trong trang quản lý database, theo mẫu `Server=<host>;Port=3306;Database=<database>;User=<user>;Password=<password>;CharSet=utf8mb4;`.
   - `Jwt__Key`: chuỗi bí mật ngẫu nhiên riêng, tối thiểu 32 ký tự.
   - `ASPNETCORE_ENVIRONMENT`: `Production`.
4. Chỉ giữ database trên ByetHost nếu dịch vụ cho phép kết nối MySQL từ máy chủ bên ngoài. Tên host, database, user và mật khẩu phải lấy từ trang quản lý MySQL; không dùng thông tin tài khoản FTP.
5. Sau khi deploy, mở `https://<ten-service>.onrender.com/api/health` để kiểm tra API và kết nối database.

Render Free có thể đưa service vào trạng thái ngủ khi không có truy cập; yêu cầu đầu tiên sau đó có thể mất thời gian để khởi động. Không dùng cấu hình free cho dịch vụ cần luôn sẵn sàng.


Tài khoản dùng thử:

- Quản trị viên: `admin@luxdiamond.com` / `Admin@123`
- Nhân viên: `staff@luxdiamond.com` / `Staff@123`
- Khách hàng: `khach@luxdiamond.com` / `Khach@123`
- Mã giảm giá: `LUX10`


## Nơi lưu dữ liệu

- Tài khoản, hồ sơ, món ăn, danh mục, bàn, đặt bàn, đơn hàng, đánh giá món, tin liên hệ, mã khuyến mãi và hạng thành viên được lưu trong MySQL.
- Phiên đăng nhập dùng cookie `HttpOnly`; mật khẩu được băm ở backend.
- Giỏ món tạm thời được lưu trong `localStorage` của trình duyệt; sau khi gửi đơn, đơn được lưu trong MySQL.
- Thanh toán online là mô phỏng nội bộ, không kết nối VNPAY/MoMo và không phát sinh giao dịch thật.
