using MediatR;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Features.Products.Queries;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Handlers.Products;

public class GetProductByIdHandler(AppDbContext db) : IRequestHandler<GetProductByIdQuery, ProductDto?>
{
    public async Task<ProductDto?> Handle(GetProductByIdQuery request, CancellationToken ct)
    {
        return await db.Products.Include(p => p.Category)
            .Where(p => p.Id == request.Id)
            .Select(p => new ProductDto(p.Id, p.Name, p.Sku, p.Description, p.Price, p.Stock,
                p.ImageUrl, p.Status.ToString(), p.CategoryId, p.Category.Name, p.CreatedAt))
            .FirstOrDefaultAsync(ct);
    }
}
