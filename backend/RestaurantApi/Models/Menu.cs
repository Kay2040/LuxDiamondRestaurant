namespace RestaurantApi.Models;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string? Description { get; set; }
    public int SortOrder { get; set; }

    public List<MenuItem> MenuItems { get; set; } = new();
}

public class MenuItem
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public string Name { get; set; } = "";
    public string? Description { get; set; }
    public decimal Price { get; set; }              // VNĐ, không có phần lẻ
    public string? ImageUrl { get; set; }
    public bool IsAvailable { get; set; } = true;   // còn phục vụ hay tạm hết
    public bool IsFeatured { get; set; }            // hiển thị ở mục món nổi bật trang chủ
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Category? Category { get; set; }
}
