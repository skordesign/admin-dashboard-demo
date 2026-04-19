using MediatR;

namespace SmartHub.Application.Features.Products.Commands;

public record UpdateProductCommand(
    Guid Id, string Name, string Sku, string? Description,
    decimal Price, int Stock, string? ImageUrl, Guid CategoryId) : IRequest<bool>;
