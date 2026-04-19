using MediatR;
using SmartHub.Application.Common;

namespace SmartHub.Application.Features.Orders.Queries;

public record GetOrdersQuery(int Page = 1, int PageSize = 10, string? Search = null,
    string? Status = null, DateTime? From = null, DateTime? To = null,
    string? SortField = null, string? SortOrder = "desc") : IRequest<PagedResult<OrderDto>>;

public record GetOrderByIdQuery(Guid Id) : IRequest<OrderDetailDto?>;

public record OrderDto(Guid Id, string OrderNumber, string CustomerName, string CustomerEmail,
    string Status, decimal Total, DateTime OrderDate, int ItemCount);

public record OrderDetailDto(Guid Id, string OrderNumber, Guid CustomerId, string CustomerName,
    string CustomerEmail, string Status, decimal Total, string? Notes, DateTime OrderDate,
    IEnumerable<OrderItemDto> Items);

public record OrderItemDto(Guid ProductId, string ProductName, string Sku, int Quantity, decimal UnitPrice, decimal Subtotal);
