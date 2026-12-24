CREATE DATABASE IF NOT EXISTS `b11_43768114_LuxDiamond`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `b11_43768114_LuxDiamond`;

CREATE TABLE IF NOT EXISTS `Users` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `FullName` varchar(100) NOT NULL,
    `Email` varchar(150) NOT NULL,
    `Phone` varchar(20) NULL,
    `Address` varchar(200) NULL,
    `PasswordHash` varchar(100) NOT NULL,
    `BirthDate` date NOT NULL,
    `Role` varchar(20) NOT NULL,
    `IsActive` tinyint(1) NOT NULL,
    `CreatedAt` datetime(6) NOT NULL,
    PRIMARY KEY (`Id`),
    UNIQUE KEY `IX_Users_Email` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS `Categories` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` varchar(100) NOT NULL,
    `Description` varchar(300) NULL,
    `SortOrder` int NOT NULL,
    PRIMARY KEY (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `DiningTables` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` varchar(20) NOT NULL,
    `Capacity` int NOT NULL,
    `Area` varchar(50) NOT NULL,
    `Status` varchar(20) NOT NULL,
    PRIMARY KEY (`Id`),
    UNIQUE KEY `IX_DiningTables_Name` (`Name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `MemberTiers` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` varchar(30) NOT NULL,
    `MinSpend` decimal(12,0) NOT NULL,
    `DiscountPercent` int NOT NULL,
    PRIMARY KEY (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Promotions` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Code` varchar(20) NOT NULL,
    `Percent` int NOT NULL,
    `StartDate` date NOT NULL,
    `EndDate` date NOT NULL,
    `IsActive` tinyint(1) NOT NULL,
    PRIMARY KEY (`Id`),
    UNIQUE KEY `IX_Promotions_Code` (`Code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `MenuItems` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `CategoryId` int NOT NULL,
    `Name` varchar(150) NOT NULL,
    `Description` varchar(500) NULL,
    `Price` decimal(12,0) NOT NULL,
    `ImageUrl` varchar(300) NULL,
    `IsAvailable` tinyint(1) NOT NULL,
    `IsFeatured` tinyint(1) NOT NULL,
    `CreatedAt` datetime(6) NOT NULL,
    PRIMARY KEY (`Id`),
    KEY `IX_MenuItems_CategoryId` (`CategoryId`),
    CONSTRAINT `FK_MenuItems_Categories_CategoryId`
        FOREIGN KEY (`CategoryId`) REFERENCES `Categories` (`Id`)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Reservations` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NOT NULL,
    `TableId` int NOT NULL,
    `CustomerName` varchar(100) NOT NULL,
    `Phone` varchar(20) NOT NULL,
    `StartTime` datetime(6) NOT NULL,
    `DurationMinutes` int NOT NULL,
    `GuestCount` int NOT NULL,
    `Status` varchar(20) NOT NULL,
    `Note` varchar(300) NULL,
    `CreatedAt` datetime(6) NOT NULL,
    PRIMARY KEY (`Id`),
    KEY `IX_Reservations_UserId` (`UserId`),
    KEY `IX_Reservations_TableId_StartTime` (`TableId`, `StartTime`),
    CONSTRAINT `FK_Reservations_Users_UserId`
        FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`)
        ON DELETE RESTRICT,
    CONSTRAINT `FK_Reservations_DiningTables_TableId`
        FOREIGN KEY (`TableId`) REFERENCES `DiningTables` (`Id`)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Orders` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NOT NULL,
    `Type` varchar(20) NOT NULL,
    `TableId` int NULL,
    `DeliveryAddress` varchar(200) NULL,
    `CustomerName` varchar(100) NOT NULL,
    `Phone` varchar(20) NOT NULL,
    `Status` varchar(20) NOT NULL,
    `PaymentMethod` varchar(20) NOT NULL,
    `PaymentStatus` varchar(20) NOT NULL,
    `Subtotal` decimal(12,0) NOT NULL,
    `TierDiscount` decimal(12,0) NOT NULL,
    `PromoCode` varchar(20) NULL,
    `CodeDiscount` decimal(12,0) NOT NULL,
    `Total` decimal(12,0) NOT NULL,
    `Note` varchar(300) NULL,
    `CreatedAt` datetime(6) NOT NULL,
    `PaidAt` datetime(6) NULL,
    PRIMARY KEY (`Id`),
    KEY `IX_Orders_UserId` (`UserId`),
    KEY `IX_Orders_TableId` (`TableId`),
    CONSTRAINT `FK_Orders_Users_UserId`
        FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`)
        ON DELETE RESTRICT,
    CONSTRAINT `FK_Orders_DiningTables_TableId`
        FOREIGN KEY (`TableId`) REFERENCES `DiningTables` (`Id`)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `OrderItems` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `OrderId` int NOT NULL,
    `MenuItemId` int NOT NULL,
    `Quantity` int NOT NULL,
    `UnitPrice` decimal(12,0) NOT NULL,
    PRIMARY KEY (`Id`),
    KEY `IX_OrderItems_OrderId` (`OrderId`),
    KEY `IX_OrderItems_MenuItemId` (`MenuItemId`),
    CONSTRAINT `FK_OrderItems_Orders_OrderId`
        FOREIGN KEY (`OrderId`) REFERENCES `Orders` (`Id`)
        ON DELETE CASCADE,
    CONSTRAINT `FK_OrderItems_MenuItems_MenuItemId`
        FOREIGN KEY (`MenuItemId`) REFERENCES `MenuItems` (`Id`)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
    KEY `IX_MenuReviews_MenuItemId` (`MenuItemId`),
    CONSTRAINT `FK_MenuReviews_Users_UserId`
        FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE RESTRICT,
    CONSTRAINT `FK_MenuReviews_Orders_OrderId`
        FOREIGN KEY (`OrderId`) REFERENCES `Orders` (`Id`) ON DELETE CASCADE,
    CONSTRAINT `FK_MenuReviews_MenuItems_MenuItemId`
        FOREIGN KEY (`MenuItemId`) REFERENCES `MenuItems` (`Id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
