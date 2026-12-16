using System.Security.Claims;

namespace RestaurantApi.Services;

public static class UserExtensions
{
    // Lấy Id người dùng đang đăng nhập từ JWT
    public static int GetUserId(this ClaimsPrincipal user) => int.Parse(user.FindFirst("uid")!.Value);
}
