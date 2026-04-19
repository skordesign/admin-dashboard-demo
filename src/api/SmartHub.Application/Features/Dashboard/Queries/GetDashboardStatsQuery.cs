using MediatR;

namespace SmartHub.Application.Features.Dashboard.Queries;

public record GetDashboardStatsQuery : IRequest<DashboardStatsDto>;

public record DashboardStatsDto(
    int TotalProducts, int TotalOrders, int TotalCustomers, decimal RevenueThisMonth,
    int OrdersToday, int LowStockProducts,
    IEnumerable<MonthlySalesDto> MonthlySales,
    IEnumerable<TopProductDto> TopProducts,
    IEnumerable<OrderStatusCountDto> OrderStatusCounts,
    IEnumerable<RecentOrderDto> RecentOrders);

public record MonthlySalesDto(string Month, decimal Revenue, int OrderCount);
public record TopProductDto(string Name, int SoldCount, decimal Revenue);
public record OrderStatusCountDto(string Status, int Count);
public record RecentOrderDto(Guid Id, string OrderNumber, string CustomerName, string Status, decimal Total, DateTime OrderDate);
