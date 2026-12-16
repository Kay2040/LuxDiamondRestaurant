namespace RestaurantApi.Models;

public class DiningTable
{
    public int Id { get; set; }
    public string Name { get; set; } = "";          // ví dụ T01
    public int Capacity { get; set; }
    public string Area { get; set; } = "";          // Trong nhà, Sân vườn, Phòng riêng
    public string Status { get; set; } = TableStatus.Available;

    public List<Reservation> Reservations { get; set; } = new();
}

public class Reservation
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public int TableId { get; set; }
    public string CustomerName { get; set; } = "";
    public string Phone { get; set; } = "";
    public DateTime StartTime { get; set; }         // lưu UTC
    public int DurationMinutes { get; set; } = 120; // mỗi lượt giữ bàn 2 giờ
    public int GuestCount { get; set; }
    public string Status { get; set; } = ReservationStatus.Pending;
    public string? Note { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime EndTime => StartTime.AddMinutes(DurationMinutes);

    public User? User { get; set; }
    public DiningTable? Table { get; set; }
}
