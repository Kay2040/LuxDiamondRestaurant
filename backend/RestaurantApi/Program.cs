using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using RestaurantApi.Data;
using RestaurantApi.Services;

var builder = WebApplication.CreateBuilder(args);

// ===== Cơ sở dữ liệu MySQL (xem bằng phpMyAdmin) =====
var connectionString = builder.Configuration.GetConnectionString("Default")!;
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

builder.Services.AddScoped<TokenService>();

// ===== API: lỗi kiểm tra dữ liệu trả về { message } =====
builder.Services.AddControllers().ConfigureApiBehaviorOptions(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var message = context.ModelState.Values
            .SelectMany(v => v.Errors)
            .Select(e => e.ErrorMessage)
            .FirstOrDefault(m => !string.IsNullOrWhiteSpace(m)) ?? "Dữ liệu không hợp lệ.";
        return new BadRequestObjectResult(new { message });
    };
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ===== Đăng nhập: JWT lưu trong cookie HttpOnly =====
var jwtKey = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Thiếu Jwt:Key trong appsettings.json");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,
            RoleClaimType = "role",
            NameClaimType = "name"
        };
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                context.Token = context.Request.Cookies["access_token"];
                return Task.CompletedTask;
            }
        };
    });
builder.Services.AddAuthorization();

var app = builder.Build();

var repoRoot = Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, "..", ".."));
var builtFrontendRoot = Path.Combine(builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot"), "luxdiamond-html");
var frontendRoot = Directory.Exists(builtFrontendRoot) ? builtFrontendRoot : Path.Combine(repoRoot, "luxdiamond-html");
var homePage = File.Exists(Path.Combine(builder.Environment.WebRootPath ?? "", "index.html"))
    ? Path.Combine(builder.Environment.WebRootPath!, "index.html")
    : Path.Combine(repoRoot, "index.html");

// ===== Tạo bảng nếu chưa có và nạp dữ liệu mẫu =====
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.EnsureCreatedAsync();
    await ExtendedSchemaInitializer.EnsureAsync(db);
    var coCotDiaChi = await db.Database.SqlQueryRaw<int>(
        "SELECT COUNT(*) AS Value FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'Users' AND column_name = 'Address'")
        .SingleAsync();
    if (coCotDiaChi == 0)
        await db.Database.ExecuteSqlRawAsync("ALTER TABLE `Users` ADD COLUMN `Address` varchar(200) NULL");
    await DataSeeder.SeedAsync(db);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// ===== Giao diện HTML đặt trong thư mục wwwroot =====
app.UseDefaultFiles();
app.UseStaticFiles();
if (Directory.Exists(frontendRoot))
{
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(frontendRoot),
        RequestPath = "/luxdiamond-html"
    });
}

app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/health", async (AppDbContext db) => new
{
    status = "ok",
    users = await db.Users.CountAsync(),
    categories = await db.Categories.CountAsync(),
    menuItems = await db.MenuItems.CountAsync(),
    tables = await db.DiningTables.CountAsync(),
    promotions = await db.Promotions.CountAsync(),
    tiers = await db.MemberTiers.CountAsync()
});

app.MapGet("/", async (HttpContext context) =>
{
    context.Response.ContentType = "text/html; charset=utf-8";
    await context.Response.SendFileAsync(homePage);
});
app.MapGet("/index.html", async (HttpContext context) =>
{
    context.Response.ContentType = "text/html; charset=utf-8";
    await context.Response.SendFileAsync(homePage);
});

app.MapControllers();
app.Run();
