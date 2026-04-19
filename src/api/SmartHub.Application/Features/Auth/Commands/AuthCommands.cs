using MediatR;

namespace SmartHub.Application.Features.Auth.Commands;

public record LoginCommand(string Email, string Password) : IRequest<AuthResultDto?>;
public record RefreshTokenCommand(string RefreshToken) : IRequest<AuthResultDto?>;
public record LogoutCommand(string UserId) : IRequest<bool>;

public record AuthResultDto(string AccessToken, string RefreshToken, DateTime ExpiresAt,
    string UserId, string Email, string FullName, IEnumerable<string> Roles);
