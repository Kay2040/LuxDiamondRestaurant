using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

[ApiController]
[Route("api/reservations")]
[Authorize]
public class ReservationsController : ControllerBase
{
    // Trạng thái được phép chuyển tiếp (nhân viên thao tác)
    private static readonly Dictionary<string, string[]> ChuyenTiep = new()
    {
        [ReservationStatus.Pending] = new[] { ReservationStatus.Confirmed, ReservationStatus.Rejected },
        [ReservationStatus.Confirmed] = new[] { ReservationStatus.Completed, ReservationStatus.Cancelled }
    };

    private readonly AppDbContext _db;

    public ReservationsController(AppDbContext db) => _db = db;

    private IQueryable<Reservation> Query() => _db.Reservations.Include(r => r.Table);

    private static object View(Reservation r) => new
    {
        r.Id, r.UserId, r.CustomerName, r.Phone, r.TableId,
        TableName = r.Table!.Name, Area = r.Table!.Area,
        r.StartTime, r.DurationMinutes, r.GuestCount, r.Status, r.Note, r.CreatedAt
    };

    // ===== Đặt bàn =====
    [HttpPost]
    public async Task<IActionResult> Create(CreateReservationDto dto)
    {
        var start = ReservationRules.ToUtc(dto.StartTime);
        if (start <= DateTime.UtcNow) return BadRequest(new { message = "Thời gian đặt bàn phải ở tương lai." });
        if (!ReservationRules.TrongGioMoCua(start))
            return BadRequest(new { message = "Giờ đặt bàn phải trong giờ mở cửa (10:00 đến 21:30)." });

        var table = await _db.DiningTables.FindAsync(dto.TableId);
        if (table == null) return NotFound(new { message = "Không tìm thấy bàn." });
        if (table.Status == TableStatus.Occupied)
            return Conflict(new { message = "Bàn đang phục vụ. Vui lòng chọn bàn khác." });
        if (table.Capacity < dto.GuestCount)
            return BadRequest(new { message = $"Bàn {table.Name} chỉ có {table.Capacity} chỗ." });

        // Giao dịch mức Serializable để hai người không đặt trùng bàn cùng lúc
        await using var tx = await _db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        if (await ReservationRules.HasOverlapAsync(_db, table.Id, start))
            return Conflict(new { message = "Bàn đã có người đặt trong khung giờ này. Vui lòng chọn bàn hoặc giờ khác." });

        var reservation = new Reservation
        {
            UserId = User.GetUserId(),
            TableId = table.Id,
            CustomerName = dto.CustomerName.Trim(),
            Phone = dto.Phone.Trim(),
            StartTime = start,
            DurationMinutes = ReservationRules.DefaultMinutes,
            GuestCount = dto.GuestCount,
            Note = dto.Note?.Trim(),
            Status = ReservationStatus.Pending
        };
        _db.Reservations.Add(reservation);
        await _db.SaveChangesAsync();

        await SyncTableAsync(table);
        await _db.SaveChangesAsync();
        await tx.CommitAsync();

        return Ok(View(await Query().FirstAsync(r => r.Id == reservation.Id)));
    }

    // ===== Khách xem và hủy =====
    [HttpGet("mine")]
    public async Task<IActionResult> Mine()
    {
        var userId = User.GetUserId();
        var list = await Query().Where(r => r.UserId == userId).OrderByDescending(r => r.StartTime).ToListAsync();
        return Ok(list.Select(View));
    }

    [HttpPatch("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = User.GetUserId();
        var r = await Query().FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId);
        if (r == null) return NotFound(new { message = "Không tìm thấy lượt đặt bàn." });

        var conHieuLuc = r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.Confirmed;
        if (!conHieuLuc || r.StartTime <= DateTime.UtcNow)
            return BadRequest(new { message = "Chỉ hủy được lượt đặt bàn còn hiệu lực và chưa đến giờ." });

        r.Status = ReservationStatus.Cancelled;
        await _db.SaveChangesAsync();
        await SyncTableAsync(r.Table!);
        await _db.SaveChangesAsync();
        return Ok(View(r));
    }

    // ===== Nhân viên, quản trị viên xử lý =====
    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpGet]
    public async Task<IActionResult> All([FromQuery] string? status, [FromQuery] DateTime? date)
    {
        var query = Query();
        if (!string.IsNullOrEmpty(status)) query = query.Where(r => r.Status == status);
        if (date.HasValue)
        {
            // date là ngày theo giờ Việt Nam (yyyy-MM-dd)
            var tu = DateTime.SpecifyKind(date.Value.Date.AddHours(-7), DateTimeKind.Utc);
            var den = tu.AddDays(1);
            query = query.Where(r => r.StartTime >= tu && r.StartTime < den);
        }
        var list = await query.OrderByDescending(r => r.StartTime).ToListAsync();
        return Ok(list.Select(View));
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> SetStatus(int id, StatusDto dto)
    {
        var r = await Query().FirstOrDefaultAsync(x => x.Id == id);
        if (r == null) return NotFound(new { message = "Không tìm thấy lượt đặt bàn." });

        if (!ChuyenTiep.TryGetValue(r.Status, out var duocPhep) || !duocPhep.Contains(dto.Status))
            return BadRequest(new { message = "Không thể chuyển sang trạng thái này." });

        r.Status = dto.Status;
        await _db.SaveChangesAsync();
        await SyncTableAsync(r.Table!);
        await _db.SaveChangesAsync();
        return Ok(View(r));
    }

    // Bàn có lượt đặt còn hiệu lực thì Đã đặt trước, hết thì trả về Trống (không đụng bàn đang phục vụ)
    private async Task SyncTableAsync(DiningTable table)
    {
        var bayGio = DateTime.UtcNow;
        var luotDat = await _db.Reservations
            .Where(r => r.TableId == table.Id
                        && (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.Confirmed)
                        && r.StartTime > bayGio.AddHours(-12))
            .ToListAsync();
        var conLuot = luotDat.Any(r => r.EndTime > bayGio);

        if (conLuot && table.Status == TableStatus.Available) table.Status = TableStatus.Reserved;
        else if (!conLuot && table.Status == TableStatus.Reserved) table.Status = TableStatus.Available;
    }
}
