using MediatR;

namespace SmartHub.Application.Features.Customers.Commands;

public record CreateCustomerCommand(string FirstName, string LastName, string Email,
    string? Phone, string? Address, string? City, string? Country) : IRequest<Guid>;

public record UpdateCustomerCommand(Guid Id, string FirstName, string LastName, string Email,
    string? Phone, string? Address, string? City, string? Country, bool IsActive) : IRequest<bool>;

public record DeleteCustomerCommand(Guid Id) : IRequest<bool>;
