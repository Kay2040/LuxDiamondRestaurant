namespace RestaurantApi.Models;

public class Promotion
{
    public int Id { get; set; }
    public string Code { get; set; } = "";           // viết hoa, 3-20 ký tự
    public int Percent { get; set; }                 // 0-100
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool IsActive { get; set; } = true;
}

public class MemberTier
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public decimal MinSpend { get; set; }            // tổng chi tiêu tối thiểu để đạt hạng
    public int DiscountPercent { get; set; }         // 0-100
}
