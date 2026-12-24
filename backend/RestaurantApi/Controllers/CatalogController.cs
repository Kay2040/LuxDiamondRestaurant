using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;

namespace RestaurantApi.Controllers;

// Danh mục và món ăn: ai cũng xem được; thêm sửa xóa món do nhân viên, danh mục do quản trị viên
[ApiController]
[Route("api")]
public class CatalogController : ControllerBase
{
    private readonly AppDbContext _db;

    public CatalogController(AppDbContext db) => _db = db;

    // ===== Danh mục =====
    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
    {
        var list = await _db.Categories
            .OrderBy(c => c.SortOrder)
            .Select(c => new { c.Id, c.Name, c.Description, c.SortOrder })
            .ToListAsync();
        return Ok(list);
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPost("categories")]
    public async Task<IActionResult> CreateCategory(CategorySaveDto dto)
    {
        var category = new Category { Name = dto.Name.Trim(), Description = dto.Description?.Trim(), SortOrder = dto.SortOrder };
        _db.Categories.Add(category);
        await _db.SaveChangesAsync();
        return Ok(new { category.Id, category.Name, category.Description, category.SortOrder });
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpPut("categories/{id:int}")]
    public async Task<IActionResult> UpdateCategory(int id, CategorySaveDto dto)
    {
        var category = await _db.Categories.FindAsync(id);
        if (category == null) return NotFound(new { message = "Không tìm thấy danh mục." });

        category.Name = dto.Name.Trim();
        category.Description = dto.Description?.Trim();
        category.SortOrder = dto.SortOrder;
        await _db.SaveChangesAsync();
        return Ok(new { category.Id, category.Name, category.Description, category.SortOrder });
    }

    [Authorize(Roles = Roles.Admin)]
    [HttpDelete("categories/{id:int}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        var category = await _db.Categories.FindAsync(id);
        if (category == null) return NotFound(new { message = "Không tìm thấy danh mục." });
        if (await _db.MenuItems.AnyAsync(m => m.CategoryId == id))
            return Conflict(new { message = "Danh mục còn món ăn, không thể xóa." });

        _db.Categories.Remove(category);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // ===== Món ăn =====
    [HttpGet("menu-items")]
    public async Task<IActionResult> GetMenuItems([FromQuery] int? categoryId, [FromQuery] string? search, [FromQuery] bool? featured)
    {
        var query = _db.MenuItems.AsQueryable();
        if (categoryId.HasValue) query = query.Where(m => m.CategoryId == categoryId.Value);
        if (featured == true) query = query.Where(m => m.IsFeatured);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var mau = "%" + search.Trim() + "%";
            query = query.Where(m => EF.Functions.Like(m.Name, mau) || EF.Functions.Like(m.Description!, mau));
        }

        var list = await query
            .OrderBy(m => m.Category!.SortOrder).ThenBy(m => m.Id)
            .Select(m => new
            {
                m.Id, m.CategoryId, CategoryName = m.Category!.Name, m.Name, m.Description,
                m.Price, m.ImageUrl, m.IsAvailable, m.IsFeatured,
                AverageRating = _db.MenuReviews.Where(r => r.MenuItemId == m.Id)
                    .Average(r => (double?)r.Rating) ?? 0,
                ReviewCount = _db.MenuReviews.Count(r => r.MenuItemId == m.Id)
            })
            .ToListAsync();
        return Ok(list);
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPost("menu-items")]
    public async Task<IActionResult> CreateMenuItem(MenuItemSaveDto dto)
    {
        if (!await _db.Categories.AnyAsync(c => c.Id == dto.CategoryId))
            return BadRequest(new { message = "Danh mục không tồn tại." });

        var item = new MenuItem();
        Gan(item, dto);
        _db.MenuItems.Add(item);
        await _db.SaveChangesAsync();
        return Ok(new { item.Id });
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPut("menu-items/{id:int}")]
    public async Task<IActionResult> UpdateMenuItem(int id, MenuItemSaveDto dto)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item == null) return NotFound(new { message = "Không tìm thấy món ăn." });
        if (!await _db.Categories.AnyAsync(c => c.Id == dto.CategoryId))
            return BadRequest(new { message = "Danh mục không tồn tại." });

        Gan(item, dto);
        await _db.SaveChangesAsync();
        return Ok(new { item.Id });
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpDelete("menu-items/{id:int}")]
    public async Task<IActionResult> DeleteMenuItem(int id)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item == null) return NotFound(new { message = "Không tìm thấy món ăn." });
        if (await _db.OrderItems.AnyAsync(i => i.MenuItemId == id))
            return Conflict(new { message = "Món đã có trong đơn hàng, hãy chuyển sang Tạm hết thay vì xóa." });

        _db.MenuItems.Remove(item);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static void Gan(MenuItem item, MenuItemSaveDto dto)
    {
        item.CategoryId = dto.CategoryId;
        item.Name = dto.Name.Trim();
        item.Description = dto.Description?.Trim();
        item.Price = dto.Price;
        item.ImageUrl = dto.ImageUrl?.Trim();
        item.IsAvailable = dto.IsAvailable;
        item.IsFeatured = dto.IsFeatured;
    }
}
