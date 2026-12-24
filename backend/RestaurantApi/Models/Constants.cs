namespace RestaurantApi.Models;

// Trạng thái lưu dạng chuỗi trong database để dễ đọc khi xem bằng phpMyAdmin.
public static class Roles
{
    public const string Customer = "Customer";
    public const string Staff = "Staff";
    public const string Admin = "Admin";
    public const string StaffOrAdmin = "Staff,Admin";   // dùng trong [Authorize(Roles = ...)]
}

public static class AuthRules
{
    public const int MinAge = 16;    // tuổi tối thiểu để tạo tài khoản
    public const int MaxAge = 120;
}

public static class TableStatus
{
    public const string Available = "Available";   // Trống
    public const string Occupied = "Occupied";     // Đang phục vụ
    public const string Reserved = "Reserved";     // Đã đặt trước
}

public static class ReservationStatus
{
    public const string Pending = "Pending";       // Chờ xác nhận
    public const string Confirmed = "Confirmed";   // Đã xác nhận
    public const string Rejected = "Rejected";     // Bị từ chối
    public const string Cancelled = "Cancelled";   // Đã hủy
    public const string Completed = "Completed";   // Hoàn thành (khách đã đến)
}

public static class OrderStatus
{
    public const string Pending = "Pending";       // Chờ xác nhận
    public const string Confirmed = "Confirmed";   // Đã xác nhận
    public const string Preparing = "Preparing";   // Đang chế biến
    public const string Served = "Served";         // Đã phục vụ
    public const string Completed = "Completed";   // Hoàn thành
    public const string Cancelled = "Cancelled";   // Đã hủy
}

public static class OrderTypes
{
    public const string DineIn = "DineIn";         // Tại chỗ
    public const string Takeaway = "Takeaway";     // Mang đi
    public const string Delivery = "Delivery";     // Giao hàng
}

public static class PaymentStates
{
    public const string Unpaid = "Unpaid";
    public const string Paid = "Paid";
}

public static class PaymentMethods
{
    public const string Online = "Online";         // mô phỏng nội bộ, không kết nối cổng thanh toán
    public const string Direct = "Direct";         // Trực tiếp
}
