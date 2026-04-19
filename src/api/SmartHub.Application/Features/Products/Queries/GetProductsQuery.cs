using MediatR;
using SmartHub.Application.Common;

namespace SmartHub.Application.Features.Products.Queries;

public record GetProductsQuery(int Page = 1, int PageSize = 10, string? Search = null, string? SortField = null, string? SortOrder = "asc", Guid? CategoryId = null)
    : IRequest<PagedResult<ProductDto>>;

public record ProductDto(
    Guid Id, string Name, string Sku, string? Description,
    decimal Price, int Stock, string? ImageUrl, string Status,
    Guid CategoryId, string CategoryName, DateTime CreatedAt);
