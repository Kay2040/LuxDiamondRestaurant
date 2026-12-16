using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

// Mã khuyến mãi và hạng thành viên
[ApiController]
[Route("api")]
public class PromotionsController : ControllerBase
{
    private readonly AppDbContext _db;

    public PromotionsController(AppDbContext db) => _db = db;

    private static object View(Promotion p) => new
    {
        p.Id, p.Code, p.Percent,
        StartDate = p.StartDate.ToString("yyyy-MM-dd"),
        EndDate = p.EndDate.ToString("yyyy-MM-dd"),
        p.IsActive, Status = MemberService.TrangThai(p)
    };

    // ===== Khách kiểm tra mã khi đặt món =====
    [Authorize]
    [HttpGet("promotions/check")]
    public async Task<IActionResult> Check([FromQuery] string code)
    {
        var (promo, loi) = await MemberService.KiemTraMaAsync(_db, code ?? "");
        if (promo == null) return BadRequest(new { message = loi });
        return Ok(new { promo.Code, promo.Percent });
    }

    // ===== Quản trị viên quản lý mã =====
    [Authorize(Roles = Roles.Admin)]
    [HttpGet("promotions")]
    public async Task<IActionResult> GetAll()
    {
        var list = await _db.Promotions.OrderByDescending(p => p.Id).ToListAsync();
        return Ok(list.Select(View));
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPost("promotions")]
    public async Task<IActionResult> Create(PromotionSaveDto dto)
    {
        var loi = KiemTra(dto);
        if (loi != null) return BadRequest(new { message = loi });

        var ma = dto.Code.Trim().ToUpperInvariant();
        if (await _db.Promotions.AnyAsync(p => p.Code == ma)) return Conflict(new { message = "Mã này đã tồn tại." });

        var promo = new Promotion { Code = ma, Percent = dto.Percent, StartDate = dto.StartDate.Date, EndDate = dto.EndDate.Date, IsActive = dto.IsActive };
        _db.Promotions.Add(promo);
        await _db.SaveChangesAsync();
        return Ok(View(promo));
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPut("promotions/{id:int}")]
    public async Task<IActionResult> Update(int id, PromotionSaveDto dto)
    {
        var promo = await _db.Promotions.FindAsync(id);
        if (promo == null) return NotFound(new { message = "Không tìm thấy mã khuyến mãi." });

        var loi = KiemTra(dto);
        if (loi != null) return BadRequest(new { message = loi });

        var ma = dto.Code.Trim().ToUpperInvariant();
        if (await _db.Promotions.AnyAsync(p => p.Code == ma && p.Id != id)) return Conflict(new { message = "Mã này đã tồn tại." });

        promo.Code = ma;
        promo.Percent = dto.Percent;
        promo.StartDate = dto.StartDate.Date;
        promo.EndDate = dto.EndDate.Date;
        promo.IsActive = dto.IsActive;
        await _db.SaveChangesAsync();
        return Ok(View(promo));
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpDelete("promotions/{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var promo = await _db.Promotions.FindAsync(id);
        if (promo == null) return NotFound(new { message = "Không tìm thấy mã khuyến mãi." });

        _db.Promotions.Remove(promo);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static string? KiemTra(PromotionSaveDto dto)
    {
        if (dto.StartDate == default || dto.EndDate == default) return "Vui lòng chọn ngày bắt đầu và ngày kết thúc.";
        if (dto.StartDate.Date > dto.EndDate.Date) return "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.";
        return null;
    }

    // ===== Hạng thành viên =====
    [HttpGet("member-tiers")]
    public async Task<IActionResult> GetTiers()
    {
        var list = await _db.MemberTiers.OrderBy(t => t.MinSpend)
            .Select(t => new { t.Id, t.Name, t.MinSpend, t.DiscountPercent })
            .ToListAsync();
        return Ok(list);
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPut("member-tiers")]
    public async Task<IActionResult> SaveTiers(List<TierSaveDto> dto)
    {
        if (dto.Count == 0) return BadRequest(new { message = "Cần ít nhất một hạng." });
        if (dto[0].MinSpend != 0) return BadRequest(new { message = "Hạng thấp nhất phải có chi tiêu tối thiểu bằng 0." });
        for (var i = 1; i < dto.Count; i++)
        {
            if (dto[i].MinSpend <= dto[i - 1].MinSpend)
                return BadRequest(new { message = "Chi tiêu tối thiểu của các hạng phải tăng dần." });
        }

        _db.MemberTiers.RemoveRange(_db.MemberTiers);
        foreach (var t in dto)
            _db.MemberTiers.Add(new MemberTier { Name = t.Name.Trim(), MinSpend = t.MinSpend, DiscountPercent = t.DiscountPercent });
        await _db.SaveChangesAsync();
        return await GetTiers();
    }

    // ===== Hạng của khách đang đăng nhập =====
    [Authorize]
    [HttpGet("member/me")]
    public async Task<IActionResult> Me()
    {
        var (hang, chiTieu, hangTiep) = await MemberService.GetTierAsync(_db, User.GetUserId());
        return Ok(new
        {
            Tier = new { hang.Name, hang.MinSpend, hang.DiscountPercent },
            Spend = chiTieu,
            NextTier = hangTiep == null ? null : new { hangTiep.Name, hangTiep.MinSpend, hangTiep.DiscountPercent }
        });
    }
}
