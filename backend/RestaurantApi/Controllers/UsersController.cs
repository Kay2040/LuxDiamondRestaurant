using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

// Quản lý tài khoản và phân quyền: chỉ quản trị viên
[ApiController]
[Route("api/users")]
[Authorize(Roles = Roles.Admin)]
public class UsersController : ControllerBase
{
    private static readonly string[] VaiTroHopLe = { Roles.Customer, Roles.Staff, Roles.Admin };
    private readonly AppDbContext _db;

    public UsersController(AppDbContext db) => _db = db;

    private static object View(User u) => new
    {
        u.Id, u.FullName, u.Email, u.Phone, u.Role, u.IsActive,
        BirthDate = u.BirthDate.ToString("yyyy-MM-dd"), u.CreatedAt
    };

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? role, [FromQuery] string? search)
    {
        var query = _db.Users.AsQueryable();
        if (!string.IsNullOrEmpty(role)) query = query.Where(u => u.Role == role);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var mau = "%" + search.Trim() + "%";
            query = query.Where(u => EF.Functions.Like(u.FullName, mau) || EF.Functions.Like(u.Email, mau));
        }
        var list = await query.OrderBy(u => u.Id).Select(u => new
        {
            u.Id,
            u.FullName,
            u.Email,
            u.Phone,
            u.Role,
            u.IsActive,
            u.BirthDate,
            u.CreatedAt,
            OrderCount = u.Orders.Count(),
            TotalSpend = u.Orders.Where(o => o.Status == OrderStatus.Completed).Sum(o => (decimal?)o.Total) ?? 0m
        }).ToListAsync();
        return Ok(list);
    }

    // ===== Đổi vai trò =====
    [HttpPatch("{id:int}/role")]
    public async Task<IActionResult> SetRole(int id, StatusDto dto)
    {
        if (!VaiTroHopLe.Contains(dto.Status)) return BadRequest(new { message = "Vai trò không hợp lệ." });
        if (id == User.GetUserId()) return BadRequest(new { message = "Không thể đổi vai trò của chính mình." });

        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "Không tìm thấy tài khoản." });

        user.Role = dto.Status;
        await _db.SaveChangesAsync();
        return Ok(View(user));
    }

    // ===== Khóa hoặc mở tài khoản =====
    [HttpPatch("{id:int}/active")]
    public async Task<IActionResult> SetActive(int id, ActiveDto dto)
    {
        if (id == User.GetUserId()) return BadRequest(new { message = "Không thể khóa chính mình." });

        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "Không tìm thấy tài khoản." });

        user.IsActive = dto.IsActive;
        await _db.SaveChangesAsync();
        return Ok(View(user));
    }
}
