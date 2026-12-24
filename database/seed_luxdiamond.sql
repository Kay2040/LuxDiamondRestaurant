USE `b11_43768114_LuxDiamond`;

START TRANSACTION;

INSERT INTO `Categories` (`Name`, `Description`, `SortOrder`)
SELECT seed.`Name`, seed.`Description`, seed.`SortOrder`
FROM (
    SELECT 'Khai vị' AS `Name`, 'Món nhẹ mở đầu bữa ăn' AS `Description`, 1 AS `SortOrder`
    UNION ALL SELECT 'Món chính', 'Bít tết, hải sản, mì Ý và món nướng', 2
    UNION ALL SELECT 'Tráng miệng', 'Món ngọt kinh điển', 3
    UNION ALL SELECT 'Đồ uống', 'Vang, nước giải khát và cà phê', 4
) AS seed
LEFT JOIN `Categories` AS existing ON existing.`Name` = seed.`Name`
WHERE existing.`Id` IS NULL;

INSERT INTO `MenuItems`
    (`CategoryId`, `Name`, `Description`, `Price`, `ImageUrl`, `IsAvailable`, `IsFeatured`, `CreatedAt`)
SELECT c.`Id`, seed.`Name`, seed.`Description`, seed.`Price`, seed.`ImageUrl`,
       seed.`IsAvailable`, seed.`IsFeatured`, UTC_TIMESTAMP(6)
FROM (
    SELECT 'Khai vị' AS `CategoryName`, 'Salad Caesar gà nướng' AS `Name`,
           'Xà lách romaine, gà nướng, phô mai Parmesan, bánh mì nướng giòn và sốt Caesar.' AS `Description`,
           135000 AS `Price`, '/luxdiamond-html/images/Salad.jpg' AS `ImageUrl`, 1 AS `IsAvailable`, 0 AS `IsFeatured`
    UNION ALL SELECT 'Khai vị', 'Súp nấm kem truffle',
           'Súp nấm mịn mượt, thơm dầu truffle, dùng kèm bánh mì bơ tỏi.',
           125000, '/luxdiamond-html/images/Soup.jpg', 1, 0
    UNION ALL SELECT 'Khai vị', 'Bruschetta cà chua húng quế',
           'Bánh mì nướng, cà chua tươi, húng quế và dầu ô liu nguyên chất.',
           115000, '/luxdiamond-html/images/Bruschetta.jpg', 1, 0
    UNION ALL SELECT 'Món chính', 'Bít tết thăn nội sốt tiêu xanh',
           'Thăn nội bò áp chảo, sốt tiêu xanh, khoai nghiền và măng tây.',
           485000, '/luxdiamond-html/images/Steak.jpg', 1, 1
    UNION ALL SELECT 'Món chính', 'Cá hồi áp chảo sốt bơ chanh',
           'Cá hồi da giòn, sốt bơ chanh, rau củ nướng.',
           395000, '/luxdiamond-html/images/Salmon.jpg', 1, 1
    UNION ALL SELECT 'Món chính', 'Mì Ý hải sản sốt cà chua',
           'Spaghetti cùng tôm, mực, nghêu trong sốt cà chua tỏi ớt.',
           265000, '/luxdiamond-html/images/Pasta.jpg', 1, 0
    UNION ALL SELECT 'Món chính', 'Sườn heo nướng BBQ',
           'Sườn heo nướng chậm, phủ sốt BBQ khói, dùng kèm khoai tây chiên.',
           345000, '/luxdiamond-html/images/BBQ.jpg', 1, 1
    UNION ALL SELECT 'Món chính', 'Risotto nấm porcini',
           'Gạo Arborio nấu kem, nấm porcini và phô mai Parmesan.',
           285000, '/luxdiamond-html/images/Risotto.jpg', 0, 0
    UNION ALL SELECT 'Món chính', 'Gà nướng thảo mộc',
           'Đùi gà nướng lò với thảo mộc, bơ tỏi và rau củ.',
           255000, '/luxdiamond-html/images/Chicken.jpg', 1, 0
    UNION ALL SELECT 'Tráng miệng', 'Tiramisu cổ điển',
           'Bánh mềm thấm cà phê, kem mascarpone và bột cacao.',
           115000, '/luxdiamond-html/images/Tiramisu.jpg', 1, 0
    UNION ALL SELECT 'Tráng miệng', 'Panna cotta dâu',
           'Kem sữa mịn mát, phủ sốt dâu tươi.',
           105000, '/luxdiamond-html/images/Panacota.jpg', 1, 0
    UNION ALL SELECT 'Tráng miệng', 'Crème brûlée vani',
           'Kem trứng vani với lớp đường caramel giòn.',
           110000, '/luxdiamond-html/images/Creme.jpg', 1, 0
    UNION ALL SELECT 'Đồ uống', 'Vang đỏ (ly)',
           'Một ly vang đỏ chọn theo món, hỏi nhân viên để được gợi ý.',
           165000, '/luxdiamond-html/images/Vang.jpg', 1, 0
    UNION ALL SELECT 'Đồ uống', 'Limonade bạc hà',
           'Chanh tươi, bạc hà, soda mát lạnh.',
           75000, '/luxdiamond-html/images/Lemon.jpg', 1, 0
    UNION ALL SELECT 'Đồ uống', 'Espresso',
           'Cà phê espresso đậm, hậu ngọt.',
           59000, '/luxdiamond-html/images/Vang.jpg', 1, 0
) AS seed
INNER JOIN `Categories` AS c ON c.`Name` = seed.`CategoryName`
LEFT JOIN `MenuItems` AS existing ON existing.`Name` = seed.`Name`
WHERE existing.`Id` IS NULL;

INSERT INTO `DiningTables` (`Name`, `Capacity`, `Area`, `Status`)
SELECT seed.`Name`, seed.`Capacity`, seed.`Area`, 'Available'
FROM (
    SELECT 'T01' AS `Name`, 2 AS `Capacity`, 'Trong nhà' AS `Area`
    UNION ALL SELECT 'T02', 2, 'Trong nhà'
    UNION ALL SELECT 'T03', 4, 'Trong nhà'
    UNION ALL SELECT 'T04', 4, 'Trong nhà'
    UNION ALL SELECT 'T05', 6, 'Trong nhà'
    UNION ALL SELECT 'T06', 4, 'Sân vườn'
    UNION ALL SELECT 'T07', 6, 'Sân vườn'
    UNION ALL SELECT 'T08', 10, 'Phòng riêng'
) AS seed
LEFT JOIN `DiningTables` AS existing ON existing.`Name` = seed.`Name`
WHERE existing.`Id` IS NULL;

INSERT INTO `MemberTiers` (`Name`, `MinSpend`, `DiscountPercent`)
SELECT seed.`Name`, seed.`MinSpend`, seed.`DiscountPercent`
FROM (
    SELECT 'Đồng' AS `Name`, 0 AS `MinSpend`, 0 AS `DiscountPercent`
    UNION ALL SELECT 'Bạc', 2000000, 3
    UNION ALL SELECT 'Vàng', 5000000, 5
    UNION ALL SELECT 'Kim cương', 10000000, 8
) AS seed
LEFT JOIN `MemberTiers` AS existing ON existing.`Name` = seed.`Name`
WHERE existing.`Id` IS NULL;

INSERT INTO `Promotions` (`Code`, `Percent`, `StartDate`, `EndDate`, `IsActive`)
SELECT 'LUX10', 10, UTC_DATE(), DATE_ADD(UTC_DATE(), INTERVAL 1 YEAR), 1
WHERE NOT EXISTS (
    SELECT 1 FROM `Promotions` WHERE `Code` = 'LUX10'
);

COMMIT;

SELECT
    (SELECT COUNT(*) FROM `Categories`) AS `Categories`,
    (SELECT COUNT(*) FROM `MenuItems`) AS `MenuItems`,
    (SELECT COUNT(*) FROM `DiningTables`) AS `DiningTables`,
    (SELECT COUNT(*) FROM `MemberTiers`) AS `MemberTiers`,
    (SELECT COUNT(*) FROM `Promotions`) AS `Promotions`;
