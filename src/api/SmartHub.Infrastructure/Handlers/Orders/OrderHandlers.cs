using MediatR;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Common;
using SmartHub.Application.Features.Orders.Commands;
using SmartHub.Application.Features.Orders.Queries;
using SmartHub.Domain.Enums;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Handlers.Orders;

public class GetOrdersHandler(AppDbContext db) : IRequestHandler<GetOrdersQuery, PagedResult<OrderDto>>
{
    public async Task<PagedResult<OrderDto>> Handle(GetOrdersQuery request, CancellationToken ct)
    {
        var query = db.Orders.Include(o => o.Customer).Include(o => o.Items).AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(o => o.OrderNumber.Contains(request.Search) ||
                o.Customer.FirstName.Contains(request.Search) || o.Customer.LastName.Contains(request.Search));

        if (!string.IsNullOrWhiteSpace(request.Status) && Enum.TryParse<OrderStatus>(request.Status, out var status))
            query = query.Where(o => o.Status == status);

        if (request.From.HasValue) query = query.Where(o => o.OrderDate >= request.From);
        if (request.To.HasValue) query = query.Where(o => o.OrderDate <= request.To);

        query = (request.SortField, request.SortOrder) switch
        {
            ("total", "asc") => query.OrderBy(o => o.Total),
            ("total", "desc") => query.OrderByDescending(o => o.Total),
            ("orderDate", "asc") => query.OrderBy(o => o.OrderDate),
            _ => query.OrderByDescending(o => o.OrderDate)
        };

        var total = await query.CountAsync(ct);
        var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize)
            .Select(o => new OrderDto(o.Id, o.OrderNumber, o.Customer.FirstName + " " + o.Customer.LastName,
                o.Customer.Email, o.Status.ToString(), o.Total, o.OrderDate, o.Items.Count))
            .ToListAsync(ct);

        return new PagedResult<OrderDto>(items, total, request.Page, request.PageSize);
    }
}

public class GetOrderByIdHandler(AppDbContext db) : IRequestHandler<GetOrderByIdQuery, OrderDetailDto?>
{
    public async Task<OrderDetailDto?> Handle(GetOrderByIdQuery request, CancellationToken ct)
    {
        var o = await db.Orders.Include(x => x.Customer).Include(x => x.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(x => x.Id == request.Id, ct);
        if (o is null) return null;
        var items = o.Items.Select(i => new OrderItemDto(i.ProductId, i.Product.Name, i.Product.Sku, i.Quantity, i.UnitPrice, i.Quantity * i.UnitPrice));
        return new OrderDetailDto(o.Id, o.OrderNumber, o.CustomerId,
            o.Customer.FirstName + " " + o.Customer.LastName, o.Customer.Email,
            o.Status.ToString(), o.Total, o.Notes, o.OrderDate, items);
    }
}

public class UpdateOrderStatusHandler(AppDbContext db) : IRequestHandler<UpdateOrderStatusCommand, bool>
{
    public async Task<bool> Handle(UpdateOrderStatusCommand request, CancellationToken ct)
    {
        var order = await db.Orders.FindAsync([request.Id], ct);
        if (order is null) return false;
        if (!Enum.TryParse<OrderStatus>(request.Status, out var status)) return false;
        order.Status = status; order.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return true;
    }
}
