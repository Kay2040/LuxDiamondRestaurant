using RestaurantApi.Models;

namespace RestaurantApi.Data;

// Nạp dữ liệu mẫu khi bảng còn trống. Mật khẩu mẫu CHỈ dùng để thử nghiệm.
public static class DataSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // ===== Tài khoản =====
        if (!db.Users.Any())
        {
            db.Users.AddRange(
                NewUser("Quản trị viên", "admin@luxdiamond.example", "0900000001", "Admin@123", Roles.Admin),
                NewUser("Nhân viên phục vụ", "staff@luxdiamond.example", "0900000002", "Staff@123", Roles.Staff),
                NewUser("Khách hàng mẫu", "khach@luxdiamond.example", "0900000003", "Khach@123", Roles.Customer));
        }

        // ===== Thực đơn =====
        if (!db.Categories.Any())
        {
            var starter = new Category { Name = "Khai vị", Description = "Món nhẹ mở đầu bữa ăn", SortOrder = 1 };
            var main = new Category { Name = "Món chính", Description = "Bít tết, hải sản, mì Ý và món nướng", SortOrder = 2 };
            var dessert = new Category { Name = "Tráng miệng", Description = "Món ngọt kinh điển", SortOrder = 3 };
            var drink = new Category { Name = "Đồ uống", Description = "Vang, nước giải khát và cà phê", SortOrder = 4 };
            db.Categories.AddRange(starter, main, dessert, drink);

            db.MenuItems.AddRange(
                Item(starter, "Salad Caesar gà nướng", "Xà lách romaine, gà nướng, phô mai Parmesan, bánh mì nướng giòn và sốt Caesar.", 135000, false),
                Item(starter, "Súp nấm kem truffle", "Súp nấm mịn mượt, thơm dầu truffle, dùng kèm bánh mì bơ tỏi.", 125000, false),
                Item(starter, "Bruschetta cà chua húng quế", "Bánh mì nướng, cà chua tươi, húng quế và dầu ô liu nguyên chất.", 115000, false),
                Item(main, "Bít tết thăn nội sốt tiêu xanh", "Thăn nội bò áp chảo, sốt tiêu xanh, khoai nghiền và măng tây.", 485000, true),
                Item(main, "Cá hồi áp chảo sốt bơ chanh", "Cá hồi da giòn, sốt bơ chanh, rau củ nướng.", 395000, true),
                Item(main, "Mì Ý hải sản sốt cà chua", "Spaghetti cùng tôm, mực, nghêu trong sốt cà chua tỏi ớt.", 265000, false),
                Item(main, "Sườn heo nướng BBQ", "Sườn heo nướng chậm, phủ sốt BBQ khói, dùng kèm khoai tây chiên.", 345000, true),
                Item(main, "Risotto nấm porcini", "Gạo Arborio nấu kem, nấm porcini và phô mai Parmesan.", 285000, false, available: false),
                Item(main, "Gà nướng thảo mộc", "Đùi gà nướng lò với thảo mộc, bơ tỏi và rau củ.", 255000, false),
                Item(dessert, "Tiramisu cổ điển", "Bánh mềm thấm cà phê, kem mascarpone và bột cacao.", 115000, false),
                Item(dessert, "Panna cotta dâu", "Kem sữa mịn mát, phủ sốt dâu tươi.", 105000, false),
                Item(dessert, "Crème brûlée vani", "Kem trứng vani với lớp đường caramel giòn.", 110000, false),
                Item(drink, "Vang đỏ (ly)", "Một ly vang đỏ chọn theo món, hỏi nhân viên để được gợi ý.", 165000, false),
                Item(drink, "Limonade bạc hà", "Chanh tươi, bạc hà, soda mát lạnh.", 75000, false),
                Item(drink, "Espresso", "Cà phê espresso đậm, hậu ngọt.", 59000, false));
        }

        // ===== Bàn =====
        if (!db.DiningTables.Any())
        {
            db.DiningTables.AddRange(
                Table("T01", 2, "Trong nhà"), Table("T02", 2, "Trong nhà"),
                Table("T03", 4, "Trong nhà"), Table("T04", 4, "Trong nhà"),
                Table("T05", 6, "Trong nhà"),
                Table("T06", 4, "Sân vườn"), Table("T07", 6, "Sân vườn"),
                Table("T08", 10, "Phòng riêng"));
        }

        // ===== Hạng thành viên và mã khuyến mãi =====
        if (!db.MemberTiers.Any())
        {
            db.MemberTiers.AddRange(
                new MemberTier { Name = "Đồng", MinSpend = 0, DiscountPercent = 0 },
                new MemberTier { Name = "Bạc", MinSpend = 2000000, DiscountPercent = 3 },
                new MemberTier { Name = "Vàng", MinSpend = 5000000, DiscountPercent = 5 },
                new MemberTier { Name = "Kim cương", MinSpend = 10000000, DiscountPercent = 8 });
        }

        if (!db.Promotions.Any())
        {
            var homNay = DateTime.UtcNow.Date;
            db.Promotions.Add(new Promotion { Code = "LUX10", Percent = 10, StartDate = homNay, EndDate = homNay.AddYears(1), IsActive = true });
        }

        await db.SaveChangesAsync();
    }

    private static User NewUser(string name, string email, string phone, string password, string role) => new()
    {
        FullName = name,
        Email = email,
        Phone = phone,
        BirthDate = new DateTime(1990, 1, 1),
        PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
        Role = role
    };

    private static MenuItem Item(Category c, string name, string desc, decimal price, bool featured, bool available = true) => new()
    {
        Category = c, Name = name, Description = desc, Price = price, IsFeatured = featured, IsAvailable = available
    };

    private static DiningTable Table(string name, int capacity, string area) => new()
    {
        Name = name, Capacity = capacity, Area = area, Status = TableStatus.Available
    };
}
