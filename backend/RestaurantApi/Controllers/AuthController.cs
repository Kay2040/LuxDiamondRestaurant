using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private const string CookieName = "access_token";
    private readonly AppDbContext _db;
    private readonly TokenService _tokens;

    public AuthController(AppDbContext db, TokenService tokens)
    {
        _db = db;
        _tokens = tokens;
    }

    // ===== Đăng ký =====
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var loiTuoi = KiemTraTuoi(dto.BirthDate);
        if (loiTuoi != null) return BadRequest(new { message = loiTuoi });

        var email = dto.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == email))
            return Conflict(new { message = "Email này đã được đăng ký." });

        var user = new User
        {
            FullName = dto.FullName.Trim(),
            Email = email,
            Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim(),
            BirthDate = dto.BirthDate.Date,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = Roles.Customer
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        GanCookie(user);
        return Ok(ToView(user));
    }

    // ===== Đăng nhập, đăng xuất =====
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            return Unauthorized(new { message = "Email hoặc mật khẩu không đúng." });
        if (!user.IsActive)
            return StatusCode(403, new { message = "Tài khoản đã bị khóa." });

        GanCookie(user);
        return Ok(ToView(user));
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        Response.Cookies.Delete(CookieName, new CookieOptions { Path = "/" });
        return NoContent();
    }

    // ===== Thông tin tài khoản =====
    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var user = await _db.Users.FindAsync(User.GetUserId());
        if (user == null || !user.IsActive) return Unauthorized(new { message = "Phiên đăng nhập không còn hiệu lực." });
        return Ok(ToView(user));
    }

    [Authorize]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(UpdateProfileDto dto)
    {
        var user = await _db.Users.FindAsync(User.GetUserId());
        if (user == null) return Unauthorized();

        user.FullName = dto.FullName.Trim();
        user.Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim();
        user.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim();
        await _db.SaveChangesAsync();

        GanCookie(user);
        return Ok(ToView(user));
    }

    [Authorize]
    [HttpPut("password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto dto)
    {
        var user = await _db.Users.FindAsync(User.GetUserId());
        if (user == null) return Unauthorized();
        if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
            return BadRequest(new { message = "Mật khẩu hiện tại không đúng." });

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("me")]
    public async Task<IActionResult> DeleteMe()
    {
        var user = await _db.Users.FindAsync(User.GetUserId());
        if (user == null) return Unauthorized();
        if (user.Role != Roles.Customer) return BadRequest(new { message = "Chỉ khách hàng mới có thể xóa tài khoản." });

        user.IsActive = false;
        await _db.SaveChangesAsync();
        Response.Cookies.Delete(CookieName, new CookieOptions { Path = "/" });
        return NoContent();
    }

    // ===== Hỗ trợ =====
    private void GanCookie(User user)
    {
        Response.Cookies.Append(CookieName, _tokens.Create(user), new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps,
            SameSite = SameSiteMode.Lax,
            Expires = DateTimeOffset.UtcNow.AddMinutes(_tokens.ExpireMinutes),
            Path = "/"
        });
    }

    private static object ToView(User u) => new
    {
        u.Id,
        u.FullName,
        u.Email,
        u.Phone,
        u.Address,
        u.Role,
        BirthDate = u.BirthDate.ToString("yyyy-MM-dd")
    };

    // Ngày sinh hợp lệ và đủ tuổi tối thiểu
    private static string? KiemTraTuoi(DateTime ngaySinh)
    {
        var homNay = DateTime.UtcNow.Date;
        if (ngaySinh == default || ngaySinh.Date > homNay) return "Ngày sinh không hợp lệ.";

        var tuoi = homNay.Year - ngaySinh.Year;
        if (ngaySinh.Date > homNay.AddYears(-tuoi)) tuoi--;

        if (tuoi < AuthRules.MinAge) return $"Cần từ {AuthRules.MinAge} tuổi trở lên để tạo tài khoản.";
        if (tuoi > AuthRules.MaxAge) return "Ngày sinh không hợp lệ.";
        return null;
    }
}
