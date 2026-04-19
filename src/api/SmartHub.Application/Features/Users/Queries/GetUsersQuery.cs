using MediatR;

namespace SmartHub.Application.Features.Users.Queries;

public record GetUsersQuery : IRequest<IEnumerable<UserDto>>;
public record GetUserByIdQuery(string Id) : IRequest<UserDto?>;

public record UserDto(string Id, string Email, string FirstName, string LastName,
    string FullName, bool IsActive, IEnumerable<string> Roles, DateTime CreatedAt);
