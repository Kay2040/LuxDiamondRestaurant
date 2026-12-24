using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

[ApiController]
[Route("api/tables")]
public class TablesController : ControllerBase
{
    private static readonly string[] TrangThaiHopLe = { TableStatus.Available, TableStatus.Occupied, TableStatus.Reserved };
    private readonly AppDbContext _db;

    public TablesController(AppDbContext db) => _db = db;

    // ===== Bàn còn trống theo ngày giờ và số khách (công khai) =====
    [HttpGet("availability")]
    public async Task<IActionResult> Availability([FromQuery] DateTime start, [FromQuery] int guests = 1)
    {
        if (start == default) return BadRequest(new { message = "Vui lòng chọn ngày giờ." });

        var batDau = ReservationRules.ToUtc(start);
        var ketThuc = batDau.AddMinutes(ReservationRules.DefaultMinutes);
        var danhSach = await _db.DiningTables.OrderBy(t => t.Name).ToListAsync();
        var luotDat = await _db.Reservations
            .Where(r => (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.Confirmed)
                        && r.StartTime < ketThuc && r.StartTime > batDau.AddHours(-12))
            .ToListAsync();
        var daDat = luotDat.Where(r => r.EndTime > batDau).Select(r => r.TableId).ToHashSet();

        return Ok(danhSach.Select(t => new
        {
            t.Id, t.Name, t.Capacity, t.Area, t.Status,
            available = t.Capacity >= guests && t.Status != TableStatus.Occupied && !daDat.Contains(t.Id)
        }));
    }

    // ===== Quản lý bàn (nhân viên, quản trị viên) =====
    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.DiningTables.OrderBy(t => t.Name)
            .Select(t => new { t.Id, t.Name, t.Capacity, t.Area, t.Status })
            .ToListAsync();
        return Ok(list);
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPost]
    public async Task<IActionResult> Create(TableSaveDto dto)
    {
        var ten = dto.Name.Trim();
        if (await _db.DiningTables.AnyAsync(t => t.Name == ten)) return Conflict(new { message = "Tên bàn đã tồn tại." });

        var table = new DiningTable { Name = ten, Capacity = dto.Capacity, Area = dto.Area.Trim(), Status = TableStatus.Available };
        _db.DiningTables.Add(table);
        await _db.SaveChangesAsync();
        return Ok(new { table.Id, table.Name, table.Capacity, table.Area, table.Status });
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, TableSaveDto dto)
    {
        var table = await _db.DiningTables.FindAsync(id);
        if (table == null) return NotFound(new { message = "Không tìm thấy bàn." });

        var ten = dto.Name.Trim();
        if (await _db.DiningTables.AnyAsync(t => t.Name == ten && t.Id != id)) return Conflict(new { message = "Tên bàn đã tồn tại." });

        table.Name = ten;
        table.Capacity = dto.Capacity;
        table.Area = dto.Area.Trim();
        await _db.SaveChangesAsync();
        return Ok(new { table.Id, table.Name, table.Capacity, table.Area, table.Status });
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> SetStatus(int id, StatusDto dto)
    {
        if (!TrangThaiHopLe.Contains(dto.Status)) return BadRequest(new { message = "Trạng thái bàn không hợp lệ." });

        var table = await _db.DiningTables.FindAsync(id);
        if (table == null) return NotFound(new { message = "Không tìm thấy bàn." });

        table.Status = dto.Status;
        await _db.SaveChangesAsync();
        return Ok(new { table.Id, table.Name, table.Capacity, table.Area, table.Status });
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var table = await _db.DiningTables.FindAsync(id);
        if (table == null) return NotFound(new { message = "Không tìm thấy bàn." });
        if (await _db.Reservations.AnyAsync(r => r.TableId == id) || await _db.Orders.AnyAsync(o => o.TableId == id))
            return Conflict(new { message = "Bàn đã có lịch sử đặt bàn hoặc đơn món, không thể xóa." });

        _db.DiningTables.Remove(table);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
