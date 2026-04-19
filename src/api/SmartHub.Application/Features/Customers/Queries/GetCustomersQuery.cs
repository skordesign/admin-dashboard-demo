using MediatR;
using SmartHub.Application.Common;

namespace SmartHub.Application.Features.Customers.Queries;

public record GetCustomersQuery(int Page = 1, int PageSize = 10, string? Search = null, string? SortField = null, string? SortOrder = "asc")
    : IRequest<PagedResult<CustomerDto>>;

public record GetCustomerByIdQuery(Guid Id) : IRequest<CustomerDetailDto?>;

public record CustomerDto(Guid Id, string FirstName, string LastName, string Email, string? Phone,
    string? City, string? Country, bool IsActive, int OrderCount, DateTime CreatedAt);

public record CustomerDetailDto(Guid Id, string FirstName, string LastName, string Email, string? Phone,
    string? Address, string? City, string? Country, bool IsActive, DateTime CreatedAt,
    IEnumerable<CustomerOrderDto> RecentOrders);

public record CustomerOrderDto(Guid Id, string OrderNumber, string Status, decimal Total, DateTime OrderDate);
