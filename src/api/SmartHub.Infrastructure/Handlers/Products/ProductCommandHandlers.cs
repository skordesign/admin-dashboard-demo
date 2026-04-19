using MediatR;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Features.Products.Commands;
using SmartHub.Domain.Entities;
using SmartHub.Domain.Enums;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Handlers.Products;

public class CreateProductHandler(AppDbContext db) : IRequestHandler<CreateProductCommand, Guid>
{
    public async Task<Guid> Handle(CreateProductCommand request, CancellationToken ct)
    {
        var product = new Product
        {
            Name = request.Name, Sku = request.Sku, Description = request.Description,
            Price = request.Price, Stock = request.Stock, ImageUrl = request.ImageUrl,
            CategoryId = request.CategoryId,
            Status = request.Stock == 0 ? ProductStatus.OutOfStock
                   : request.Stock < 10 ? ProductStatus.LowStock
                   : ProductStatus.InStock
        };
        db.Products.Add(product);
        await db.SaveChangesAsync(ct);
        return product.Id;
    }
}

public class UpdateProductHandler(AppDbContext db) : IRequestHandler<UpdateProductCommand, bool>
{
    public async Task<bool> Handle(UpdateProductCommand request, CancellationToken ct)
    {
        var product = await db.Products.FindAsync([request.Id], ct);
        if (product is null) return false;
        product.Name = request.Name; product.Sku = request.Sku; product.Description = request.Description;
        product.Price = request.Price; product.Stock = request.Stock; product.ImageUrl = request.ImageUrl;
        product.CategoryId = request.CategoryId; product.UpdatedAt = DateTime.UtcNow;
        product.Status = request.Stock == 0 ? ProductStatus.OutOfStock
                       : request.Stock < 10 ? ProductStatus.LowStock
                       : ProductStatus.InStock;
        await db.SaveChangesAsync(ct);
        return true;
    }
}

public class DeleteProductHandler(AppDbContext db) : IRequestHandler<DeleteProductCommand, bool>
{
    public async Task<bool> Handle(DeleteProductCommand request, CancellationToken ct)
    {
        var product = await db.Products.FindAsync([request.Id], ct);
        if (product is null) return false;
        db.Products.Remove(product);
        await db.SaveChangesAsync(ct);
        return true;
    }
}

public class DeleteProductsHandler(AppDbContext db) : IRequestHandler<DeleteProductsCommand, int>
{
    public async Task<int> Handle(DeleteProductsCommand request, CancellationToken ct)
    {
        var ids = request.Ids.ToList();
        return await db.Products.Where(p => ids.Contains(p.Id)).ExecuteDeleteAsync(ct);
    }
}
