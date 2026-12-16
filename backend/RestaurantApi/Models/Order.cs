namespace RestaurantApi.Models;

public class Order
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string Type { get; set; } = OrderTypes.DineIn;
    public int? TableId { get; set; }                // chỉ có khi ăn tại chỗ
    public string? DeliveryAddress { get; set; }     // chỉ có khi giao hàng
    public string CustomerName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Status { get; set; } = OrderStatus.Pending;
    public string PaymentMethod { get; set; } = PaymentMethods.Direct;
    public string PaymentStatus { get; set; } = PaymentStates.Unpaid;
    public decimal Subtotal { get; set; }            // tạm tính
    public decimal TierDiscount { get; set; }        // giảm theo hạng thành viên
    public string? PromoCode { get; set; }
    public decimal CodeDiscount { get; set; }        // giảm theo mã khuyến mãi
    public decimal Total { get; set; }               // tiền phải trả
    public string? Note { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? PaidAt { get; set; }

    public User? User { get; set; }
    public DiningTable? Table { get; set; }
    public List<OrderItem> Items { get; set; } = new();
}

public class OrderItem
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public int MenuItemId { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }           // giá tại thời điểm đặt

    public Order? Order { get; set; }
    public MenuItem? MenuItem { get; set; }
}
