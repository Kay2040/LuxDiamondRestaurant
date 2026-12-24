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
