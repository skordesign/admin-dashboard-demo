using MediatR;

namespace SmartHub.Application.Features.Products.Commands;

public record DeleteProductCommand(Guid Id) : IRequest<bool>;
public record DeleteProductsCommand(IEnumerable<Guid> Ids) : IRequest<int>;
