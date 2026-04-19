using MediatR;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Common;
using SmartHub.Application.Features.Customers.Commands;
using SmartHub.Application.Features.Customers.Queries;
using SmartHub.Domain.Entities;
using SmartHub.Infrastructure.Data;

namespace SmartHub.Infrastructure.Handlers.Customers;

public class GetCustomersHandler(AppDbContext db) : IRequestHandler<GetCustomersQuery, PagedResult<CustomerDto>>
{
    public async Task<PagedResult<CustomerDto>> Handle(GetCustomersQuery request, CancellationToken ct)
    {
        var query = db.Customers.AsQueryable();
        if (!string.IsNullOrWhiteSpace(request.Search))
            query = query.Where(c => c.FirstName.Contains(request.Search) || c.LastName.Contains(request.Search) || c.Email.Contains(request.Search));

        query = (request.SortField, request.SortOrder) switch
        {
            ("email", _) => request.SortOrder == "desc" ? query.OrderByDescending(c => c.Email) : query.OrderBy(c => c.Email),
            ("createdAt", "desc") => query.OrderByDescending(c => c.CreatedAt),
            _ => query.OrderBy(c => c.FirstName)
        };

        var total = await query.CountAsync(ct);
        var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize)
            .Select(c => new CustomerDto(c.Id, c.FirstName, c.LastName, c.Email, c.Phone, c.City, c.Country,
                c.IsActive, c.Orders.Count, c.CreatedAt))
            .ToListAsync(ct);

        return new PagedResult<CustomerDto>(items, total, request.Page, request.PageSize);
    }
}

public class GetCustomerByIdHandler(AppDbContext db) : IRequestHandler<GetCustomerByIdQuery, CustomerDetailDto?>
{
    public async Task<CustomerDetailDto?> Handle(GetCustomerByIdQuery request, CancellationToken ct)
    {
        var c = await db.Customers.Include(x => x.Orders).FirstOrDefaultAsync(x => x.Id == request.Id, ct);
        if (c is null) return null;
        var recentOrders = c.Orders.OrderByDescending(o => o.OrderDate).Take(5)
            .Select(o => new CustomerOrderDto(o.Id, o.OrderNumber, o.Status.ToString(), o.Total, o.OrderDate));
        return new CustomerDetailDto(c.Id, c.FirstName, c.LastName, c.Email, c.Phone, c.Address, c.City, c.Country, c.IsActive, c.CreatedAt, recentOrders);
    }
}

public class CreateCustomerHandler(AppDbContext db) : IRequestHandler<CreateCustomerCommand, Guid>
{
    public async Task<Guid> Handle(CreateCustomerCommand request, CancellationToken ct)
    {
        var customer = new Customer { FirstName = request.FirstName, LastName = request.LastName, Email = request.Email, Phone = request.Phone, Address = request.Address, City = request.City, Country = request.Country };
        db.Customers.Add(customer);
        await db.SaveChangesAsync(ct);
        return customer.Id;
    }
}

public class UpdateCustomerHandler(AppDbContext db) : IRequestHandler<UpdateCustomerCommand, bool>
{
    public async Task<bool> Handle(UpdateCustomerCommand request, CancellationToken ct)
    {
        var c = await db.Customers.FindAsync([request.Id], ct);
        if (c is null) return false;
        c.FirstName = request.FirstName; c.LastName = request.LastName; c.Email = request.Email;
        c.Phone = request.Phone; c.Address = request.Address; c.City = request.City; c.Country = request.Country;
        c.IsActive = request.IsActive; c.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
        return true;
    }
}

public class DeleteCustomerHandler(AppDbContext db) : IRequestHandler<DeleteCustomerCommand, bool>
{
    public async Task<bool> Handle(DeleteCustomerCommand request, CancellationToken ct)
    {
        var c = await db.Customers.FindAsync([request.Id], ct);
        if (c is null) return false;
        db.Customers.Remove(c);
        await db.SaveChangesAsync(ct);
        return true;
    }
}
