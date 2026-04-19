using MediatR;

namespace SmartHub.Application.Features.Users.Commands;

public record CreateUserCommand(string Email, string FirstName, string LastName,
    string Password, IEnumerable<string> Roles) : IRequest<string>;

public record UpdateUserCommand(string Id, string FirstName, string LastName,
    bool IsActive, IEnumerable<string> Roles) : IRequest<bool>;

public record DeleteUserCommand(string Id) : IRequest<bool>;
