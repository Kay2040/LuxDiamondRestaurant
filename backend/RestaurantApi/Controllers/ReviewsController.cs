using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

[ApiController]
[Route("api/reviews")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ReviewsController(AppDbContext db) => _db = db;

    [AllowAnonymous]
    [HttpGet("menu-items/{menuItemId:int}")]
    public async Task<IActionResult> ForMenuItem(int menuItemId)
    {
        if (!await _db.MenuItems.AnyAsync(m => m.Id == menuItemId))
            return NotFound(new { message = "Không tìm thấy món ăn." });

        var reviews = await _db.MenuReviews
            .Where(r => r.MenuItemId == menuItemId)
            .OrderByDescending(r => r.CreatedAt)
            .Take(10)
            .Select(r => new { r.Rating, r.Comment, r.CreatedAt })
            .ToListAsync();

        return Ok(reviews);
    }

    [Authorize(Roles = Roles.Customer)]
    [HttpGet("mine")]
    public async Task<IActionResult> Mine([FromQuery] int orderId)
    {
        var userId = User.GetUserId();
        if (!await _db.Orders.AnyAsync(o => o.Id == orderId && o.UserId == userId))
            return NotFound(new { message = "Không tìm thấy đơn món." });

        var reviews = await _db.MenuReviews
            .Where(r => r.OrderId == orderId && r.UserId == userId)
            .Select(r => new { r.MenuItemId, r.Rating, r.Comment })
            .ToListAsync();
        return Ok(reviews);
    }

    [Authorize(Roles = Roles.Customer)]
    [HttpPost("orders/{orderId:int}/menu-items/{menuItemId:int}")]
    public async Task<IActionResult> Create(int orderId, int menuItemId, MenuReviewSaveDto dto)
    {
        var userId = User.GetUserId();
        var order = await _db.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);
        if (order == null) return NotFound(new { message = "Không tìm thấy đơn món." });
        if (order.Status != OrderStatus.Completed)
            return BadRequest(new { message = "Chỉ có thể đánh giá sau khi đơn món hoàn thành." });
        if (!order.Items.Any(i => i.MenuItemId == menuItemId))
            return BadRequest(new { message = "Món này không thuộc đơn món đã chọn." });
        if (await _db.MenuReviews.AnyAsync(r =>
                r.UserId == userId && r.OrderId == orderId && r.MenuItemId == menuItemId))
            return Conflict(new { message = "Bạn đã đánh giá món này trong đơn." });

        var review = new MenuReview
        {
            UserId = userId,
            OrderId = orderId,
            MenuItemId = menuItemId,
            Rating = dto.Rating,
            Comment = string.IsNullOrWhiteSpace(dto.Comment) ? null : dto.Comment.Trim()
        };
        _db.MenuReviews.Add(review);
        await _db.SaveChangesAsync();
        return Ok(new { review.Id, review.MenuItemId, review.Rating, review.Comment, review.CreatedAt });
    }
}
