using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Models;

namespace RestaurantApi.Services;

// Quy tắc đặt bàn dùng chung
public static class ReservationRules
{
    public const int DefaultMinutes = 120;       // mỗi lượt giữ bàn 2 giờ
    public const int MoCua = 10 * 60;            // mở cửa 10:00 (tính bằng phút trong ngày)
    public const int GioCuoiDat = 21 * 60 + 30;  // đặt muộn nhất 21:30

    // Chuyển mọi thời gian về UTC (chưa rõ múi giờ thì coi là UTC)
    public static DateTime ToUtc(DateTime t) => t.Kind switch
    {
        DateTimeKind.Utc => t,
        DateTimeKind.Local => t.ToUniversalTime(),
        _ => DateTime.SpecifyKind(t, DateTimeKind.Utc)
    };

    // Việt Nam UTC+7, không có giờ mùa hè
    public static DateTime GioVietNam(DateTime utc) => utc.AddHours(7);

    public static DateTime NgayVietNamHomNay() => DateTime.UtcNow.AddHours(7).Date;

    public static bool TrongGioMoCua(DateTime startUtc)
    {
        var gio = GioVietNam(startUtc);
        var phut = gio.Hour * 60 + gio.Minute;
        return phut >= MoCua && phut <= GioCuoiDat;
    }

    // Hai lượt đặt trùng nhau khi: bắt đầu_A < kết thúc_B và bắt đầu_B < kết thúc_A
    public static async Task<bool> HasOverlapAsync(AppDbContext db, int tableId, DateTime startUtc)
    {
        var endUtc = startUtc.AddMinutes(DefaultMinutes);
        var candidates = await db.Reservations
            .Where(r => r.TableId == tableId
                        && (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.Confirmed)
                        && r.StartTime < endUtc
                        && r.StartTime > startUtc.AddHours(-12))
            .ToListAsync();
        return candidates.Any(r => r.EndTime > startUtc);
    }
}
