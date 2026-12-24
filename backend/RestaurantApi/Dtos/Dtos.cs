using System.ComponentModel.DataAnnotations;

namespace RestaurantApi.Dtos;

// Quy tắc dùng chung (khớp với kiểm tra ở giao diện)
public static class Rules
{
    public const string Name = @"^[\p{L} ]{2,100}$";
    public const string Email = @"^[^@\s]+@[^@\s]+\.[^@\s]+$";
    public const string Phone = @"^[0-9]{10}$";
}

// ===== Tài khoản =====
public class RegisterDto
{
    [Required(ErrorMessage = "Vui lòng nhập họ tên."), RegularExpression(Rules.Name, ErrorMessage = "Họ tên chỉ gồm chữ cái và khoảng trắng, từ 2 đến 100 ký tự.")]
    public string FullName { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng nhập email."), RegularExpression(Rules.Email, ErrorMessage = "Email phải đúng định dạng ten@tenmien.com."), StringLength(150)]
    public string Email { get; set; } = "";

    [RegularExpression(Rules.Phone, ErrorMessage = "Số điện thoại phải gồm đúng 10 chữ số.")]
    public string? Phone { get; set; }

    public DateTime BirthDate { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu."), MinLength(8, ErrorMessage = "Mật khẩu tối thiểu 8 ký tự."), StringLength(100)]
    public string Password { get; set; } = "";
}

public class LoginDto
{
    [Required(ErrorMessage = "Vui lòng nhập email.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu.")]
    public string Password { get; set; } = "";
}

public class UpdateProfileDto
{
    [Required(ErrorMessage = "Vui lòng nhập họ tên."), RegularExpression(Rules.Name, ErrorMessage = "Họ tên chỉ gồm chữ cái và khoảng trắng, từ 2 đến 100 ký tự.")]
    public string FullName { get; set; } = "";

    [RegularExpression(Rules.Phone, ErrorMessage = "Số điện thoại phải gồm đúng 10 chữ số.")]
    public string? Phone { get; set; }

    [StringLength(200, ErrorMessage = "Địa chỉ tối đa 200 ký tự.")]
    public string? Address { get; set; }
}

public class ChangePasswordDto
{
    [Required(ErrorMessage = "Vui lòng nhập mật khẩu hiện tại.")]
    public string CurrentPassword { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng nhập mật khẩu mới."), MinLength(8, ErrorMessage = "Mật khẩu mới tối thiểu 8 ký tự."), StringLength(100)]
    public string NewPassword { get; set; } = "";
}

// ===== Thực đơn =====
public class CategorySaveDto
{
    [Required(ErrorMessage = "Vui lòng nhập tên danh mục."), StringLength(100, ErrorMessage = "Tên danh mục tối đa 100 ký tự.")]
    public string Name { get; set; } = "";

    [StringLength(300)]
    public string? Description { get; set; }

    [Range(0, 1000, ErrorMessage = "Thứ tự hiển thị phải từ 0 đến 1000.")]
    public int SortOrder { get; set; }
}

public class MenuItemSaveDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Vui lòng chọn danh mục.")]
    public int CategoryId { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập tên món."), StringLength(150, ErrorMessage = "Tên món tối đa 150 ký tự.")]
    public string Name { get; set; } = "";

    [StringLength(500)]
    public string? Description { get; set; }

    [Range(1, 100000000, ErrorMessage = "Giá phải lớn hơn 0 và không quá 100.000.000.")]
    public decimal Price { get; set; }

    [StringLength(300)]
    public string? ImageUrl { get; set; }

    public bool IsAvailable { get; set; } = true;
    public bool IsFeatured { get; set; }
}

// ===== Bàn =====
public class TableSaveDto
{
    [Required(ErrorMessage = "Vui lòng nhập tên bàn."), StringLength(20)]
    public string Name { get; set; } = "";

    [Range(1, 50, ErrorMessage = "Số chỗ phải từ 1 đến 50.")]
    public int Capacity { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập khu vực."), StringLength(50)]
    public string Area { get; set; } = "";
}

// Dùng chung cho các API đổi trạng thái (bàn, đặt bàn, đơn món)
public class StatusDto
{
    [Required(ErrorMessage = "Vui lòng nhập trạng thái.")]
    public string Status { get; set; } = "";
}

// ===== Đặt bàn =====
public class CreateReservationDto
{
    public int TableId { get; set; }

    // Gửi dạng ISO có múi giờ, ví dụ new Date("2026-11-30T19:00").toISOString()
    public DateTime StartTime { get; set; }

    [Range(1, 20, ErrorMessage = "Số khách phải từ 1 đến 20.")]
    public int GuestCount { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập họ tên."), RegularExpression(Rules.Name, ErrorMessage = "Họ tên chỉ gồm chữ cái và khoảng trắng, từ 2 đến 100 ký tự.")]
    public string CustomerName { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng nhập số điện thoại."), RegularExpression(Rules.Phone, ErrorMessage = "Số điện thoại phải gồm đúng 10 chữ số.")]
    public string Phone { get; set; } = "";

    [StringLength(300)]
    public string? Note { get; set; }
}

// ===== Đơn món =====
public class OrderItemDto
{
    public int MenuItemId { get; set; }

    [Range(1, 20, ErrorMessage = "Số lượng mỗi món phải từ 1 đến 20.")]
    public int Quantity { get; set; }
}

public class CreateOrderDto
{
    [Required(ErrorMessage = "Vui lòng chọn hình thức.")]
    public string Type { get; set; } = "";          // DineIn | Takeaway | Delivery

    public int? TableId { get; set; }               // bắt buộc khi DineIn

    [StringLength(200, MinimumLength = 10, ErrorMessage = "Địa chỉ giao hàng từ 10 đến 200 ký tự.")]
    public string? DeliveryAddress { get; set; }    // bắt buộc khi Delivery

    [Required(ErrorMessage = "Vui lòng nhập họ tên."), RegularExpression(Rules.Name, ErrorMessage = "Họ tên chỉ gồm chữ cái và khoảng trắng, từ 2 đến 100 ký tự.")]
    public string CustomerName { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng nhập số điện thoại."), RegularExpression(Rules.Phone, ErrorMessage = "Số điện thoại phải gồm đúng 10 chữ số.")]
    public string Phone { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng chọn hình thức thanh toán.")]
    public string PaymentMethod { get; set; } = ""; // Online | Direct

    [StringLength(20)]
    public string? PromoCode { get; set; }

    [StringLength(300)]
    public string? Note { get; set; }

    [MinLength(1, ErrorMessage = "Đơn món cần ít nhất một món.")]
    public List<OrderItemDto> Items { get; set; } = new();
}

public class MenuReviewSaveDto
{
    [Range(1, 5, ErrorMessage = "Điểm đánh giá phải từ 1 đến 5 sao.")]
    public int Rating { get; set; }

    [StringLength(500, ErrorMessage = "Đánh giá tối đa 500 ký tự.")]
    public string? Comment { get; set; }
}

public class ContactMessageCreateDto
{
    [Required(ErrorMessage = "Vui lòng nhập họ tên."), StringLength(100)]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng nhập email."), EmailAddress(ErrorMessage = "Email không đúng định dạng."), StringLength(150)]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Vui lòng nhập nội dung."), StringLength(2000, MinimumLength = 5)]
    public string Message { get; set; } = "";
}

/// <summary>Contains a QR image for simulated checkout; it does not initiate a payment.</summary>
public sealed record DemoPaymentQrDto(string QrCode);

// ===== Khuyến mãi và hạng thành viên =====
public class PromotionSaveDto
{
    [Required(ErrorMessage = "Vui lòng nhập mã."), RegularExpression("^[A-Za-z0-9]{3,20}$", ErrorMessage = "Mã gồm 3 đến 20 chữ hoặc số, không dấu, không khoảng trắng.")]
    public string Code { get; set; } = "";

    [Range(0, 100, ErrorMessage = "Phần trăm giảm phải từ 0 đến 100.")]
    public int Percent { get; set; }

    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool IsActive { get; set; } = true;
}

public class TierSaveDto
{
    [Required(ErrorMessage = "Tên hạng không được để trống."), StringLength(30)]
    public string Name { get; set; } = "";

    [Range(0, 1000000000, ErrorMessage = "Chi tiêu tối thiểu không hợp lệ.")]
    public decimal MinSpend { get; set; }

    [Range(0, 100, ErrorMessage = "Ưu đãi phải từ 0 đến 100.")]
    public int DiscountPercent { get; set; }
}

// ===== Quản lý tài khoản =====
public class ActiveDto
{
    public bool IsActive { get; set; }
}
