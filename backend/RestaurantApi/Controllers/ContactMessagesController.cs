using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;

namespace RestaurantApi.Controllers;

[ApiController]
[Route("api/contact-messages")]
public class ContactMessagesController : ControllerBase
{
    private readonly AppDbContext _db;

    public ContactMessagesController(AppDbContext db) => _db = db;

    [AllowAnonymous]
    [HttpPost]
    public async Task<IActionResult> Create(ContactMessageCreateDto dto)
    {
        var message = new ContactMessage
        {
            Name = dto.Name.Trim(),
            Email = dto.Email.Trim(),
            Message = dto.Message.Trim()
        };
        _db.ContactMessages.Add(message);
        await _db.SaveChangesAsync();
        return Accepted(new { message = "Tin nhắn đã được gửi đến nhân viên nhà hàng." });
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet]
    public async Task<IActionResult> All()
    {
        var messages = await _db.ContactMessages
            .OrderBy(m => m.IsRead)
            .ThenByDescending(m => m.CreatedAt)
            .Take(200)
            .Select(m => new
            {
                m.Id, m.Name, m.Email, m.Message, m.CreatedAt, m.IsRead, m.ReadAt
            })
            .ToListAsync();
        return Ok(messages);
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [HttpGet("unread-count")]
    public async Task<IActionResult> UnreadCount()
    {
        var count = await _db.ContactMessages.CountAsync(m => !m.IsRead);
        return Ok(new { count });
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPatch("{id:int}/read")]
    public async Task<IActionResult> MarkRead(int id)
    {
        var message = await _db.ContactMessages.FindAsync(id);
        if (message == null) return NotFound(new { message = "Không tìm thấy tin liên hệ." });

        if (!message.IsRead)
        {
            message.IsRead = true;
            message.ReadAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }
        return Ok(new { message.Id, message.IsRead, message.ReadAt });
    }
}
