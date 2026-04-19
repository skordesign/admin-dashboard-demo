using MediatR;
using SmartHub.Application.Features.Products.Queries;

namespace SmartHub.Application.Features.Products.Queries;

public record GetProductByIdQuery(Guid Id) : IRequest<ProductDto?>;
