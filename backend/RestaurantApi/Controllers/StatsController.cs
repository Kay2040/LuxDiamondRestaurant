using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

// Thống kê: chỉ quản trị viên
[ApiController]
[Route("api/stats")]
[Authorize(Roles = Roles.Admin)]
public class StatsController : ControllerBase
{
    private readonly AppDbContext _db;

    public StatsController(AppDbContext db) => _db = db;

    [HttpGet("summary")]
    public async Task<IActionResult> Summary()
    {
        var homNay = ReservationRules.NgayVietNamHomNay();
        var dauThang = new DateTime(homNay.Year, homNay.Month, 1).AddMonths(-5);   // 6 tháng gần nhất
        var tuUtc = DateTime.SpecifyKind(dauThang.AddHours(-7), DateTimeKind.Utc);

        var donXong = await _db.Orders
            .Where(o => o.Status == OrderStatus.Completed && o.CreatedAt >= tuUtc)
            .Include(o => o.Items).ThenInclude(i => i.MenuItem).ThenInclude(m => m!.Category)
            .ToListAsync();

        // ===== Doanh thu 7 ngày và 6 tháng =====
        var theoNgay = Enumerable.Range(0, 7).Select(k => homNay.AddDays(k - 6)).Select(ngay => new
        {
            Date = ngay.ToString("yyyy-MM-dd"),
            Revenue = donXong.Where(o => ReservationRules.GioVietNam(o.CreatedAt).Date == ngay).Sum(o => o.Total)
        }).ToList();

        var theoThang = Enumerable.Range(0, 6).Select(k => dauThang.AddMonths(k)).Select(thang => new
        {
            Month = thang.ToString("yyyy-MM"),
            Revenue = donXong.Where(o =>
            {
                var gio = ReservationRules.GioVietNam(o.CreatedAt);
                return gio.Year == thang.Year && gio.Month == thang.Month;
            }).Sum(o => o.Total)
        }).ToList();

        // ===== Món bán chạy và tỷ trọng theo danh mục =====
        var dongMon = donXong.SelectMany(o => o.Items).ToList();
        var topMon = dongMon.GroupBy(i => i.MenuItemId).Select(g => new
        {
            Name = g.First().MenuItem!.Name,
            Quantity = g.Sum(i => i.Quantity),
            Revenue = g.Sum(i => i.Quantity * i.UnitPrice)
        }).OrderByDescending(x => x.Quantity).Take(5).ToList();

        var tongTien = dongMon.Sum(i => i.Quantity * i.UnitPrice);
        var theoDanhMuc = dongMon.GroupBy(i => i.MenuItem!.Category!.Name).Select(g => new
        {
            Name = g.Key,
            Revenue = g.Sum(i => i.Quantity * i.UnitPrice),
            Percent = tongTien == 0 ? 0 : Math.Round(g.Sum(i => i.Quantity * i.UnitPrice) * 100 / tongTien, 1)
        }).OrderByDescending(x => x.Revenue).ToList();

        // ===== Số liệu hôm nay =====
        var tuHomNay = DateTime.SpecifyKind(homNay.AddHours(-7), DateTimeKind.Utc);
        var denHomNay = tuHomNay.AddDays(1);
        var donHomNay = await _db.Orders.CountAsync(o => o.CreatedAt >= tuHomNay && o.CreatedAt < denHomNay && o.Status != OrderStatus.Cancelled);
        var datBanHomNay = await _db.Reservations.CountAsync(r => r.StartTime >= tuHomNay && r.StartTime < denHomNay
            && r.Status != ReservationStatus.Cancelled && r.Status != ReservationStatus.Rejected);
        var tongBan = await _db.DiningTables.CountAsync();
        var banDangPhucVu = await _db.DiningTables.CountAsync(t => t.Status == TableStatus.Occupied);

        return Ok(new
        {
            Today = new
            {
                Revenue = theoNgay[6].Revenue,
                Orders = donHomNay,
                Reservations = datBanHomNay,
                OccupiedTables = banDangPhucVu,
                TotalTables = tongBan
            },
            RevenueByDay = theoNgay,
            RevenueByMonth = theoThang,
            TopItems = topMon,
            ByCategory = theoDanhMuc
        });
    }

}
