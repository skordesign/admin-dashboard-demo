using MediatR;

namespace SmartHub.Application.Features.Orders.Commands;

public record UpdateOrderStatusCommand(Guid Id, string Status) : IRequest<bool>;
