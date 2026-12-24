using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using RestaurantApi.Models;

namespace RestaurantApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
    public DbSet<DiningTable> DiningTables => Set<DiningTable>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Promotion> Promotions => Set<Promotion>();
    public DbSet<MemberTier> MemberTiers => Set<MemberTier>();
    public DbSet<MenuReview> MenuReviews => Set<MenuReview>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        // ===== Tài khoản =====
        b.Entity<User>(e =>
        {
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.FullName).HasMaxLength(100).IsRequired();
            e.Property(x => x.Email).HasMaxLength(150).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(20);
            e.Property(x => x.Address).HasMaxLength(200);
            e.Property(x => x.PasswordHash).HasMaxLength(100).IsRequired();
            e.Property(x => x.Role).HasMaxLength(20).IsRequired();
            e.Property(x => x.BirthDate).HasColumnType("date");
        });

        // ===== Thực đơn =====
        b.Entity<Category>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(100).IsRequired();
            e.Property(x => x.Description).HasMaxLength(300);
        });

        b.Entity<MenuItem>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(150).IsRequired();
            e.Property(x => x.Description).HasMaxLength(500);
            e.Property(x => x.ImageUrl).HasMaxLength(300);
            e.Property(x => x.Price).HasPrecision(12, 0);
            e.HasOne(x => x.Category).WithMany(c => c.MenuItems)
                .HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
        });

        // ===== Bàn và đặt bàn =====
        b.Entity<DiningTable>(e =>
        {
            e.HasIndex(x => x.Name).IsUnique();
            e.Property(x => x.Name).HasMaxLength(20).IsRequired();
            e.Property(x => x.Area).HasMaxLength(50).IsRequired();
            e.Property(x => x.Status).HasMaxLength(20).IsRequired();
        });

        b.Entity<Reservation>(e =>
        {
            e.Ignore(x => x.EndTime);
            e.Property(x => x.CustomerName).HasMaxLength(100).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(20).IsRequired();
            e.Property(x => x.Status).HasMaxLength(20).IsRequired();
            e.Property(x => x.Note).HasMaxLength(300);
            e.HasIndex(x => new { x.TableId, x.StartTime });
            e.HasOne(x => x.User).WithMany(u => u.Reservations)
                .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Table).WithMany(t => t.Reservations)
                .HasForeignKey(x => x.TableId).OnDelete(DeleteBehavior.Restrict);
        });

        // ===== Đơn món =====
        b.Entity<Order>(e =>
        {
            e.Property(x => x.Type).HasMaxLength(20).IsRequired();
            e.Property(x => x.DeliveryAddress).HasMaxLength(200);
            e.Property(x => x.CustomerName).HasMaxLength(100).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(20).IsRequired();
            e.Property(x => x.Status).HasMaxLength(20).IsRequired();
            e.Property(x => x.PaymentMethod).HasMaxLength(20).IsRequired();
            e.Property(x => x.PaymentStatus).HasMaxLength(20).IsRequired();
            e.Property(x => x.PromoCode).HasMaxLength(20);
            e.Property(x => x.Note).HasMaxLength(300);
            e.Property(x => x.Subtotal).HasPrecision(12, 0);
            e.Property(x => x.TierDiscount).HasPrecision(12, 0);
            e.Property(x => x.CodeDiscount).HasPrecision(12, 0);
            e.Property(x => x.Total).HasPrecision(12, 0);
            e.HasOne(x => x.User).WithMany(u => u.Orders)
                .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Table).WithMany()
                .HasForeignKey(x => x.TableId).OnDelete(DeleteBehavior.SetNull);
        });

        b.Entity<OrderItem>(e =>
        {
            e.Property(x => x.UnitPrice).HasPrecision(12, 0);
            e.HasOne(x => x.Order).WithMany(o => o.Items)
                .HasForeignKey(x => x.OrderId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.MenuItem).WithMany()
                .HasForeignKey(x => x.MenuItemId).OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<MenuReview>(e =>
        {
            e.HasIndex(x => new { x.UserId, x.OrderId, x.MenuItemId }).IsUnique();
            e.Property(x => x.Comment).HasMaxLength(500);
            e.HasOne(x => x.User).WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Order).WithMany().HasForeignKey(x => x.OrderId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.MenuItem).WithMany().HasForeignKey(x => x.MenuItemId).OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<ContactMessage>(e =>
        {
            e.HasIndex(x => new { x.IsRead, x.CreatedAt });
            e.Property(x => x.Name).HasMaxLength(100).IsRequired();
            e.Property(x => x.Email).HasMaxLength(150).IsRequired();
            e.Property(x => x.Message).HasMaxLength(2000).IsRequired();
        });

        // ===== Khuyến mãi và hạng thành viên =====
        b.Entity<Promotion>(e =>
        {
            e.HasIndex(x => x.Code).IsUnique();
            e.Property(x => x.Code).HasMaxLength(20).IsRequired();
            e.Property(x => x.StartDate).HasColumnType("date");
            e.Property(x => x.EndDate).HasColumnType("date");
        });

        b.Entity<MemberTier>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(30).IsRequired();
            e.Property(x => x.MinSpend).HasPrecision(12, 0);
        });

        // ===== MySQL không lưu múi giờ: đọc ra luôn coi là UTC để JSON có hậu tố Z =====
        var utc = new ValueConverter<DateTime, DateTime>(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
        var utcCoGiaTri = new ValueConverter<DateTime?, DateTime?>(v => v, v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v);
        var cotNgay = new[] { "BirthDate", "StartDate", "EndDate" };

        foreach (var entity in b.Model.GetEntityTypes())
        {
            foreach (var p in entity.GetProperties())
            {
                if (cotNgay.Contains(p.Name)) continue;
                if (p.ClrType == typeof(DateTime)) p.SetValueConverter(utc);
                else if (p.ClrType == typeof(DateTime?)) p.SetValueConverter(utcCoGiaTri);
            }
        }
    }
}
