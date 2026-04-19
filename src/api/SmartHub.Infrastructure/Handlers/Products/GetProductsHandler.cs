using MediatR;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Common;
using SmartHub.Application.Features.Products.Queries;
using SmartHub.Domain.Enums;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Handlers.Products;

public class GetProductsHandler(AppDbContext db) : IRequestHandler<GetProductsQuery, PagedResult<ProductDto>>
{
    public async Task<PagedResult<ProductDto>> Handle(GetProductsQuery request, CancellationToken ct)
    {
        var query = db.Products.Include(p => p.Category).AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(p => p.Name.Contains(request.Search) || p.Sku.Contains(request.Search));

        if (request.CategoryId.HasValue)
            query = query.Where(p => p.CategoryId == request.CategoryId);

        query = (request.SortField, request.SortOrder) switch
        {
            ("name", "desc") => query.OrderByDescending(p => p.Name),
            ("price", "asc") => query.OrderBy(p => p.Price),
            ("price", "desc") => query.OrderByDescending(p => p.Price),
            ("stock", "asc") => query.OrderBy(p => p.Stock),
            ("stock", "desc") => query.OrderByDescending(p => p.Stock),
            ("createdAt", "desc") => query.OrderByDescending(p => p.CreatedAt),
            _ => query.OrderBy(p => p.Name)
        };

        var total = await query.CountAsync(ct);
        var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize)
            .Select(p => new ProductDto(p.Id, p.Name, p.Sku, p.Description, p.Price, p.Stock,
                p.ImageUrl, p.Status.ToString(), p.CategoryId, p.Category.Name, p.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<ProductDto>(items, total, request.Page, request.PageSize);
    }
}
