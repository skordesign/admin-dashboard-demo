using MediatR;

namespace SmartHub.Application.Features.Products.Commands;

public record CreateProductCommand(
    string Name, string Sku, string? Description,
    decimal Price, int Stock, string? ImageUrl, Guid CategoryId) : IRequest<Guid>;
