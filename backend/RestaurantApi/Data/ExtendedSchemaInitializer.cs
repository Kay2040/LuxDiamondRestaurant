using Microsoft.EntityFrameworkCore;

namespace RestaurantApi.Data;

public static class ExtendedSchemaInitializer
{
    public static async Task EnsureAsync(AppDbContext db)
    {
        await db.Database.ExecuteSqlRawAsync("""
            CREATE TABLE IF NOT EXISTS `MenuReviews` (
                `Id` int NOT NULL AUTO_INCREMENT,
                `UserId` int NOT NULL,
                `OrderId` int NOT NULL,
                `MenuItemId` int NOT NULL,
                `Rating` int NOT NULL,
                `Comment` varchar(500) NULL,
                `CreatedAt` datetime(6) NOT NULL,
                PRIMARY KEY (`Id`),
                UNIQUE KEY `IX_MenuReviews_UserId_OrderId_MenuItemId` (`UserId`, `OrderId`, `MenuItemId`),
                KEY `IX_MenuReviews_OrderId` (`OrderId`),
                KEY `IX_MenuReviews_MenuItemId` (`MenuItemId`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            """);

        await db.Database.ExecuteSqlRawAsync("""
            CREATE TABLE IF NOT EXISTS `ContactMessages` (
                `Id` int NOT NULL AUTO_INCREMENT,
                `Name` varchar(100) NOT NULL,
                `Email` varchar(150) NOT NULL,
                `Message` varchar(2000) NOT NULL,
                `CreatedAt` datetime(6) NOT NULL,
                `IsRead` tinyint(1) NOT NULL,
                `ReadAt` datetime(6) NULL,
                PRIMARY KEY (`Id`),
                KEY `IX_ContactMessages_IsRead_CreatedAt` (`IsRead`, `CreatedAt`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
            """);
    }
}
