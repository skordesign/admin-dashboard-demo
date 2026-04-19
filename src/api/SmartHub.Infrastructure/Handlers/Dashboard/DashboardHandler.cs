using MediatR;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Features.Dashboard.Queries;
using SmartHub.Domain.Enums;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Handlers.Dashboard;

public class GetDashboardStatsHandler(AppDbContext db) : IRequestHandler<GetDashboardStatsQuery, DashboardStatsDto>
{
    public async Task<DashboardStatsDto> Handle(GetDashboardStatsQuery request, CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var todayStart = now.Date;

        var totalProducts = await db.Products.CountAsync(ct);
        var totalOrders = await db.Orders.CountAsync(ct);
        var totalCustomers = await db.Customers.CountAsync(ct);
        var revenueThisMonth = await db.Orders
            .Where(o => o.OrderDate >= monthStart && o.Status != OrderStatus.Cancelled)
            .SumAsync(o => o.Total, ct);
        var ordersToday = await db.Orders.CountAsync(o => o.OrderDate >= todayStart, ct);
        var lowStock = await db.Products.CountAsync(p => p.Status == ProductStatus.LowStock || p.Status == ProductStatus.OutOfStock, ct);

        var twelveMonthsAgo = now.AddMonths(-11);
        var monthlySales = await db.Orders
            .Where(o => o.OrderDate >= new DateTime(twelveMonthsAgo.Year, twelveMonthsAgo.Month, 1, 0, 0, 0, DateTimeKind.Utc) && o.Status != OrderStatus.Cancelled)
            .GroupBy(o => new { o.OrderDate.Year, o.OrderDate.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Revenue = g.Sum(o => o.Total), Count = g.Count() })
            .OrderBy(x => x.Year).ThenBy(x => x.Month)
            .ToListAsync(ct);

        var monthlySalesDtos = monthlySales.Select(x =>
            new MonthlySalesDto($"{x.Year}-{x.Month:D2}", x.Revenue, x.Count));

        var topProducts = await db.OrderItems
            .Include(i => i.Product)
            .GroupBy(i => new { i.ProductId, i.Product.Name })
            .Select(g => new { g.Key.Name, SoldCount = g.Sum(i => i.Quantity), Revenue = g.Sum(i => i.Quantity * i.UnitPrice) })
            .OrderByDescending(x => x.SoldCount).Take(5)
            .Select(x => new TopProductDto(x.Name, x.SoldCount, x.Revenue))
            .ToListAsync(ct);

        var statusCounts = await db.Orders
            .GroupBy(o => o.Status)
            .Select(g => new OrderStatusCountDto(g.Key.ToString(), g.Count()))
            .ToListAsync(ct);

        var recentOrders = await db.Orders.Include(o => o.Customer)
            .OrderByDescending(o => o.OrderDate).Take(10)
            .Select(o => new RecentOrderDto(o.Id, o.OrderNumber,
                o.Customer.FirstName + " " + o.Customer.LastName,
                o.Status.ToString(), o.Total, o.OrderDate))
            .ToListAsync(ct);

        return new DashboardStatsDto(totalProducts, totalOrders, totalCustomers, revenueThisMonth,
            ordersToday, lowStock, monthlySalesDtos, topProducts, statusCounts, recentOrders);
    }
}
