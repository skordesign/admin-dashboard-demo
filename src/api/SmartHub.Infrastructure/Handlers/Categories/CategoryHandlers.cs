using MediatR;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Features.Categories.Commands;
using SmartHub.Application.Features.Categories.Queries;
using SmartHub.Domain.Entities;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Handlers.Categories;

public class GetCategoriesHandler(AppDbContext db) : IRequestHandler<GetCategoriesQuery, IEnumerable<CategoryDto>>
{
    public async Task<IEnumerable<CategoryDto>> Handle(GetCategoriesQuery request, CancellationToken ct)
    {
        var all = await db.Categories.Include(c => c.Children).ToListAsync(ct);
        var counts = await db.Products.GroupBy(p => p.CategoryId)
            .Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(x => x.Key, x => x.Count, ct);
        return all.Where(c => c.ParentId == null).Select(c => MapCategory(c, counts));
    }

    private static CategoryDto MapCategory(Category c, Dictionary<Guid, int> counts) =>
        new(c.Id, c.Name, c.Description, c.IconClass, c.ParentId,
            counts.GetValueOrDefault(c.Id, 0),
            c.Children.Select(child => MapCategory(child, counts)));
}

public class GetCategoryByIdHandler(AppDbContext db) : IRequestHandler<GetCategoryByIdQuery, CategoryDto?>
{
    public async Task<CategoryDto?> Handle(GetCategoryByIdQuery request, CancellationToken ct)
    {
        var c = await db.Categories.Include(x => x.Children).FirstOrDefaultAsync(x => x.Id == request.Id, ct);
        if (c is null) return null;
        var count = await db.Products.CountAsync(p => p.CategoryId == request.Id, ct);
        return new CategoryDto(c.Id, c.Name, c.Description, c.IconClass, c.ParentId, count, []);
    }
}

public class CreateCategoryHandler(AppDbContext db) : IRequestHandler<CreateCategoryCommand, Guid>
{
    public async Task<Guid> Handle(CreateCategoryCommand request, CancellationToken ct)
    {
        var cat = new Category { Name = request.Name, Description = request.Description, IconClass = request.IconClass, ParentId = request.ParentId };
        db.Categories.Add(cat);
        await db.SaveChangesAsync(ct);
        return cat.Id;
    }
}

public class UpdateCategoryHandler(AppDbContext db) : IRequestHandler<UpdateCategoryCommand, bool>
{
    public async Task<bool> Handle(UpdateCategoryCommand request, CancellationToken ct)
    {
        var cat = await db.Categories.FindAsync([request.Id], ct);
        if (cat is null) return false;
        cat.Name = request.Name; cat.Description = request.Description;
        cat.IconClass = request.IconClass; cat.ParentId = request.ParentId; cat.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return true;
    }
}

public class DeleteCategoryHandler(AppDbContext db) : IRequestHandler<DeleteCategoryCommand, bool>
{
    public async Task<bool> Handle(DeleteCategoryCommand request, CancellationToken ct)
    {
        var cat = await db.Categories.FindAsync([request.Id], ct);
        if (cat is null) return false;
        db.Categories.Remove(cat);
        await db.SaveChangesAsync(ct);
        return true;
    }
}
