using Bogus;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SmartHub.Domain.Entities;
using SmartHub.Domain.Enums;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Seed;

public static class DataSeeder
{
    public static async Task SeedAsync(AppDbContext db, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        await db.Database.MigrateAsync();

        await SeedRolesAsync(roleManager);
        await SeedUsersAsync(userManager);

        if (await db.Categories.AnyAsync()) return;

        var categories = SeedCategories(db);
        await db.SaveChangesAsync();

        var products = SeedProducts(db, categories);
        await db.SaveChangesAsync();

        var customers = SeedCustomers(db);
        await db.SaveChangesAsync();

        SeedOrders(db, customers, products);
        await db.SaveChangesAsync();
    }

    private static async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
    {
        foreach (var role in new[] { "Admin", "Manager", "Viewer" })
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));
    }

    private static async Task SeedUsersAsync(UserManager<ApplicationUser> userManager)
    {
        var users = new[]
        {
            (Email: "admin@smarthub.com", First: "Alice", Last: "Admin", Role: "Admin"),
            (Email: "manager@smarthub.com", First: "Bob", Last: "Manager", Role: "Manager"),
            (Email: "viewer@smarthub.com", First: "Carol", Last: "Viewer", Role: "Viewer")
        };

        foreach (var (email, first, last, role) in users)
        {
            if (await userManager.FindByEmailAsync(email) is not null) continue;
            var user = new ApplicationUser { Email = email, UserName = email, FirstName = first, LastName = last, EmailConfirmed = true };
            var result = await userManager.CreateAsync(user, "Admin@123");
            if (result.Succeeded) await userManager.AddToRoleAsync(user, role);
        }
    }

    private static List<Category> SeedCategories(AppDbContext db)
    {
        var categories = new List<Category>
        {
            new() { Id = Guid.NewGuid(), Name = "Electronics", Description = "Gadgets and devices", IconClass = "pi pi-desktop" },
            new() { Id = Guid.NewGuid(), Name = "Clothing", Description = "Fashion and apparel", IconClass = "pi pi-tag" },
            new() { Id = Guid.NewGuid(), Name = "Books", Description = "Books and literature", IconClass = "pi pi-book" },
            new() { Id = Guid.NewGuid(), Name = "Home & Garden", Description = "Home improvement products", IconClass = "pi pi-home" },
            new() { Id = Guid.NewGuid(), Name = "Sports", Description = "Sports and fitness", IconClass = "pi pi-star" }
        };

        var subCategories = new List<Category>
        {
            new() { Id = Guid.NewGuid(), Name = "Smartphones", ParentId = categories[0].Id, IconClass = "pi pi-mobile" },
            new() { Id = Guid.NewGuid(), Name = "Laptops", ParentId = categories[0].Id, IconClass = "pi pi-desktop" },
            new() { Id = Guid.NewGuid(), Name = "Men's Wear", ParentId = categories[1].Id, IconClass = "pi pi-user" },
            new() { Id = Guid.NewGuid(), Name = "Women's Wear", ParentId = categories[1].Id, IconClass = "pi pi-user" },
        };

        db.Categories.AddRange([.. categories, .. subCategories]);
        return [.. categories, .. subCategories];
    }

    private static List<Product> SeedProducts(AppDbContext db, List<Category> categories)
    {
        Randomizer.Seed = new Random(42);
        var faker = new Faker<Product>()
            .RuleFor(p => p.Id, _ => Guid.NewGuid())
            .RuleFor(p => p.Name, f => f.Commerce.ProductName())
            .RuleFor(p => p.Sku, f => f.Commerce.Ean8())
            .RuleFor(p => p.Description, f => f.Commerce.ProductDescription())
            .RuleFor(p => p.Price, f => decimal.Parse(f.Commerce.Price(5, 2000)))
            .RuleFor(p => p.Stock, f => f.Random.Int(0, 200))
            .RuleFor(p => p.ImageUrl, f => $"https://picsum.photos/seed/{f.Random.Int(1, 1000)}/400/300")
            .RuleFor(p => p.CategoryId, f => f.PickRandom(categories).Id)
            .RuleFor(p => p.Status, (_, p) => p.Stock == 0 ? ProductStatus.OutOfStock : p.Stock < 10 ? ProductStatus.LowStock : ProductStatus.InStock)
            .RuleFor(p => p.CreatedAt, f => f.Date.Past(2).ToUniversalTime())
            .RuleFor(p => p.UpdatedAt, (f, p) => f.Date.Between(p.CreatedAt, DateTime.UtcNow).ToUniversalTime());

        var products = faker.Generate(50);
        db.Products.AddRange(products);
        return products;
    }

    private static List<Customer> SeedCustomers(AppDbContext db)
    {
        Randomizer.Seed = new Random(123);
        var faker = new Faker<Customer>()
            .RuleFor(c => c.Id, _ => Guid.NewGuid())
            .RuleFor(c => c.FirstName, f => f.Name.FirstName())
            .RuleFor(c => c.LastName, f => f.Name.LastName())
            .RuleFor(c => c.Email, (f, c) => f.Internet.Email(c.FirstName, c.LastName))
            .RuleFor(c => c.Phone, f => f.Phone.PhoneNumber())
            .RuleFor(c => c.Address, f => f.Address.StreetAddress())
            .RuleFor(c => c.City, f => f.Address.City())
            .RuleFor(c => c.Country, f => f.Address.Country())
            .RuleFor(c => c.IsActive, f => f.Random.Bool(0.9f))
            .RuleFor(c => c.CreatedAt, f => f.Date.Past(3).ToUniversalTime())
            .RuleFor(c => c.UpdatedAt, (f, c) => f.Date.Between(c.CreatedAt, DateTime.UtcNow).ToUniversalTime());

        var customers = faker.Generate(100);
        db.Customers.AddRange(customers);
        return customers;
    }

    private static void SeedOrders(AppDbContext db, List<Customer> customers, List<Product> products)
    {
        Randomizer.Seed = new Random(456);
        var rng = new Random(456);
        var statuses = Enum.GetValues<OrderStatus>();
        var orders = new List<Order>();
        var orderItems = new List<OrderItem>();
        var orderNum = 1000;

        foreach (var customer in customers.Take(80))
        {
            var orderCount = rng.Next(1, 5);
            for (var i = 0; i < orderCount; i++)
            {
                var orderDate = DateTime.UtcNow.AddDays(-rng.Next(0, 365));
                var selectedProducts = products.OrderBy(_ => rng.Next()).Take(rng.Next(1, 5)).ToList();
                var items = selectedProducts.Select(p => new OrderItem
                {
                    Id = Guid.NewGuid(),
                    ProductId = p.Id,
                    Quantity = rng.Next(1, 4),
                    UnitPrice = p.Price,
                    CreatedAt = orderDate,
                    UpdatedAt = orderDate
                }).ToList();

                var total = items.Sum(item => item.Quantity * item.UnitPrice);
                var status = (OrderStatus)statuses.GetValue(rng.Next(statuses.Length))!;
                var order = new Order
                {
                    Id = Guid.NewGuid(),
                    OrderNumber = $"ORD-{++orderNum}",
                    CustomerId = customer.Id,
                    Status = status,
                    Total = total,
                    OrderDate = orderDate,
                    CreatedAt = orderDate,
                    UpdatedAt = orderDate,
                    Items = items
                };
                orders.Add(order);
            }
        }

        db.Orders.AddRange(orders);
    }
}
