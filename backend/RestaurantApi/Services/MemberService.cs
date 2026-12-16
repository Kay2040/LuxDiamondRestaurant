using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Models;

namespace RestaurantApi.Services;

// Hạng thành viên và mã khuyến mãi
public static class MemberService
{
    // Hạng tính theo tổng tiền các đơn đã hoàn thành của khách
    public static async Task<(MemberTier Tier, decimal Spend, MemberTier? Next)> GetTierAsync(AppDbContext db, int userId)
    {
        var spend = await db.Orders
            .Where(o => o.UserId == userId && o.Status == OrderStatus.Completed)
            .SumAsync(o => (decimal?)o.Total) ?? 0m;

        var tiers = await db.MemberTiers.OrderBy(t => t.MinSpend).ToListAsync();
        if (tiers.Count == 0) return (new MemberTier { Name = "Thành viên", MinSpend = 0, DiscountPercent = 0 }, spend, null);

        var tier = tiers.LastOrDefault(t => t.MinSpend <= spend) ?? tiers[0];
        var next = tiers.FirstOrDefault(t => t.MinSpend > tier.MinSpend);
        return (tier, spend, next);
    }

    // Dang | ChuaBatDau | HetHan | Tat
    public static string TrangThai(Promotion p)
    {
        var homNay = ReservationRules.NgayVietNamHomNay();
        if (!p.IsActive) return "Tat";
        if (homNay < p.StartDate.Date) return "ChuaBatDau";
        if (homNay > p.EndDate.Date) return "HetHan";
        return "Dang";
    }

    public static async Task<(Promotion? Promo, string? Error)> KiemTraMaAsync(AppDbContext db, string code)
    {
        var chuan = code.Trim().ToUpperInvariant();
        if (chuan == "") return (null, "Vui lòng nhập mã khuyến mãi.");

        var promo = await db.Promotions.FirstOrDefaultAsync(p => p.Code == chuan);
        if (promo == null) return (null, "Mã khuyến mãi không tồn tại.");

        switch (TrangThai(promo))
        {
            case "Tat": return (null, "Mã khuyến mãi đang tạm tắt.");
            case "ChuaBatDau": return (null, "Mã khuyến mãi chưa đến ngày áp dụng.");
            case "HetHan": return (null, "Mã khuyến mãi đã hết hạn.");
            default: return (promo, null);
        }
    }
}
