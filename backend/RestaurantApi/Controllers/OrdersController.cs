using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QRCoder;
using RestaurantApi.Data;
using RestaurantApi.Dtos;
using RestaurantApi.Models;
using RestaurantApi.Services;

namespace RestaurantApi.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController : ControllerBase
{
    // Trạng thái được phép chuyển tiếp (nhân viên thao tác)
    private static readonly Dictionary<string, string[]> ChuyenTiep = new()
    {
        [OrderStatus.Pending] = new[] { OrderStatus.Confirmed, OrderStatus.Cancelled },
        [OrderStatus.Confirmed] = new[] { OrderStatus.Preparing, OrderStatus.Cancelled },
        [OrderStatus.Preparing] = new[] { OrderStatus.Served, OrderStatus.Cancelled },
        [OrderStatus.Served] = new[] { OrderStatus.Completed }
    };

    private readonly AppDbContext _db;

    public OrdersController(AppDbContext db) => _db = db;

    private IQueryable<Order> Query() => _db.Orders.Include(o => o.Table).Include(o => o.Items).ThenInclude(i => i.MenuItem);

    private static object View(Order o, bool includeDemoQr = false) => new
    {
        o.Id, o.UserId, o.Type,
        TableName = o.Table != null ? o.Table.Name : null,
        o.DeliveryAddress, o.CustomerName, o.Phone, o.Status, o.PaymentMethod, o.PaymentStatus,
        o.Subtotal, o.TierDiscount, o.PromoCode, o.CodeDiscount, o.Total, o.Note, o.CreatedAt, o.PaidAt,
        DemoPaymentQr = includeDemoQr
            && o.PaymentMethod == PaymentMethods.Online
            && o.PaymentStatus != PaymentStates.Paid
            && o.Status != OrderStatus.Cancelled
                ? TaoQrMoPhong(o.Id)
                : null,
        Items = o.Items.Select(i => new { i.MenuItemId, Name = i.MenuItem != null ? i.MenuItem.Name : "", i.Quantity, i.UnitPrice }).ToList()
    };

    private static string TaoQrMoPhong(int orderId) =>
        TaoQrMoPhong($"LUXDIAMOND-DEMO-{orderId}-{Guid.NewGuid():N}");

    private static string TaoQrMoPhong(string noiDung)
    {
        using var generator = new QRCodeGenerator();
        using var qrData = generator.CreateQrCode(noiDung, QRCodeGenerator.ECCLevel.Q);
        var svg = new SvgQRCode(qrData).GetGraphic(6);
        return "data:image/svg+xml;base64," + Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(svg));
    }

    /// <summary>Creates a non-transferable QR code for the simulated checkout flow.</summary>
    [HttpGet("demo-payment-qr")]
    [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
    [ProducesResponseType(typeof(DemoPaymentQrDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public ActionResult<DemoPaymentQrDto> DemoPaymentQr()
    {
        var qrCode = TaoQrMoPhong($"LUXDIAMOND-DEMO-{Guid.NewGuid():N}");
        return Ok(new DemoPaymentQrDto(qrCode));
    }

    // ===== Đặt món =====
    [HttpPost]
    public async Task<IActionResult> Create(CreateOrderDto dto)
    {
        var cacLoai = new[] { OrderTypes.DineIn, OrderTypes.Takeaway, OrderTypes.Delivery };
        if (!cacLoai.Contains(dto.Type)) return BadRequest(new { message = "Hình thức đặt món không hợp lệ." });
        if (dto.PaymentMethod != PaymentMethods.Online && dto.PaymentMethod != PaymentMethods.Direct)
            return BadRequest(new { message = "Hình thức thanh toán không hợp lệ." });

        DiningTable? table = null;
        if (dto.Type == OrderTypes.DineIn)
        {
            if (dto.TableId == null) return BadRequest(new { message = "Vui lòng chọn bàn." });
            table = await _db.DiningTables.FindAsync(dto.TableId.Value);
            if (table == null) return BadRequest(new { message = "Bàn không tồn tại." });
            if (table.Status == TableStatus.Occupied)
                return Conflict(new { message = "Bàn đang phục vụ. Vui lòng chọn bàn khác." });
        }
        if (dto.Type == OrderTypes.Delivery && string.IsNullOrWhiteSpace(dto.DeliveryAddress))
            return BadRequest(new { message = "Vui lòng nhập địa chỉ giao hàng." });

        // Gộp các dòng trùng món, kiểm tra món còn bán
        var gop = dto.Items.GroupBy(i => i.MenuItemId).Select(g => new { Id = g.Key, Qty = g.Sum(x => x.Quantity) }).ToList();
        if (gop.Any(g => g.Qty > 20)) return BadRequest(new { message = "Mỗi món tối đa 20 phần." });
        var ids = gop.Select(g => g.Id).ToList();
        var monAn = await _db.MenuItems.Where(m => ids.Contains(m.Id)).ToListAsync();
        if (monAn.Count != ids.Count || monAn.Any(m => !m.IsAvailable))
            return BadRequest(new { message = "Có món không tồn tại hoặc đã tạm hết." });

        var userId = User.GetUserId();
        var order = new Order
        {
            UserId = userId,
            Type = dto.Type,
            TableId = table?.Id,
            DeliveryAddress = dto.Type == OrderTypes.Delivery ? dto.DeliveryAddress!.Trim() : null,
            CustomerName = dto.CustomerName.Trim(),
            Phone = dto.Phone.Trim(),
            PaymentMethod = dto.PaymentMethod,
            Note = dto.Note?.Trim()
        };
        foreach (var g in gop)
        {
            var mon = monAn.First(m => m.Id == g.Id);
            order.Items.Add(new OrderItem { MenuItemId = mon.Id, Quantity = g.Qty, UnitPrice = mon.Price });
        }

        // Giá tiền: giảm theo hạng thành viên và theo mã khuyến mãi (cùng tính trên tạm tính)
        order.Subtotal = order.Items.Sum(i => i.UnitPrice * i.Quantity);
        var (hang, _, _) = await MemberService.GetTierAsync(_db, userId);
        order.TierDiscount = Math.Round(order.Subtotal * hang.DiscountPercent / 100m, 0);

        if (!string.IsNullOrWhiteSpace(dto.PromoCode))
        {
            var (promo, loi) = await MemberService.KiemTraMaAsync(_db, dto.PromoCode);
            if (promo == null) return BadRequest(new { message = loi });
            order.PromoCode = promo.Code;
            order.CodeDiscount = Math.Round(order.Subtotal * promo.Percent / 100m, 0);
        }
        order.Total = Math.Max(0m, order.Subtotal - order.TierDiscount - order.CodeDiscount);

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();
        return Ok(View(await Query().FirstAsync(o => o.Id == order.Id)));
    }

    // ===== Khách xem và hủy =====
    [HttpGet("mine")]
    public async Task<IActionResult> Mine()
    {
        var userId = User.GetUserId();
        var list = await Query().Where(o => o.UserId == userId).OrderByDescending(o => o.CreatedAt).ToListAsync();
        return Ok(list.Select(o => View(o, includeDemoQr: true)));
    }

    [HttpPatch("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = User.GetUserId();
        var order = await Query().FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);
        if (order == null) return NotFound(new { message = "Không tìm thấy đơn món." });
        if (order.PaymentStatus == PaymentStates.Paid)
            return BadRequest(new { message = "Đơn đã thanh toán. Vui lòng liên hệ nhà hàng để được hỗ trợ." });
        if (order.Status != OrderStatus.Pending)
            return BadRequest(new { message = "Chỉ hủy được đơn đang chờ xác nhận." });

        order.Status = OrderStatus.Cancelled;
        await _db.SaveChangesAsync();
        return Ok(View(order));
    }

    [HttpPost("{id:int}/simulate-payment")]
    public async Task<IActionResult> SimulatePayment(int id)
    {
        var userId = User.GetUserId();
        var order = await Query().FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);
        if (order == null) return NotFound(new { message = "Không tìm thấy đơn món." });
        if (order.PaymentMethod != PaymentMethods.Online)
            return BadRequest(new { message = "Đơn này không sử dụng thanh toán online." });
        if (order.Status == OrderStatus.Cancelled)
            return BadRequest(new { message = "Không thể thanh toán đơn đã hủy." });
        if (order.PaymentStatus == PaymentStates.Paid) return Ok(View(order));

        order.PaymentStatus = PaymentStates.Paid;
        order.PaidAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(View(order));
    }

    // ===== Nhân viên, quản trị viên xử lý =====
    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpGet]
    public async Task<IActionResult> All([FromQuery] string? status)
    {
        var query = Query();
        if (!string.IsNullOrEmpty(status)) query = query.Where(o => o.Status == status);
        var list = await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
        return Ok(list.Select(o => View(o)));
    }

    [Authorize(Roles = Roles.StaffOrAdmin)]
    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> SetStatus(int id, StatusDto dto)
    {
        var order = await Query().FirstOrDefaultAsync(o => o.Id == id);
        if (order == null) return NotFound(new { message = "Không tìm thấy đơn món." });

        if (!ChuyenTiep.TryGetValue(order.Status, out var duocPhep) || !duocPhep.Contains(dto.Status))
            return BadRequest(new { message = "Không thể chuyển sang trạng thái này." });
        if (dto.Status == OrderStatus.Cancelled && order.PaymentStatus == PaymentStates.Paid)
            return BadRequest(new { message = "Đơn đã thanh toán. Vui lòng xử lý hoàn tiền trước khi hủy." });
        if (dto.Status == OrderStatus.Completed
            && order.PaymentMethod == PaymentMethods.Online
            && order.PaymentStatus != PaymentStates.Paid)
            return BadRequest(new { message = "Vui lòng hoàn tất thanh toán mô phỏng trước khi hoàn thành đơn." });

        order.Status = dto.Status;
        if (dto.Status == OrderStatus.Completed
            && order.PaymentMethod == PaymentMethods.Direct
            && order.PaymentStatus != PaymentStates.Paid)
        {
            order.PaymentStatus = PaymentStates.Paid;
            order.PaidAt = DateTime.UtcNow;
        }
        await _db.SaveChangesAsync();
        return Ok(View(order));
    }
}
