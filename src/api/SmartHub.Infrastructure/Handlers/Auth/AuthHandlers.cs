using MediatR;
using Microsoft.AspNetCore.Identity;
using SmartHub.Application.Features.Auth.Commands;
using SmartHub.Domain.Entities;
using SmartHub.Infrastructure.Services;

namespace SmartHub.Infrastructure.Handlers.Auth;

public class LoginHandler(UserManager<ApplicationUser> userManager, JwtService jwt)
    : IRequestHandler<LoginCommand, AuthResultDto?>
{
    public async Task<AuthResultDto?> Handle(LoginCommand request, CancellationToken ct)
    {
        var user = await userManager.FindByEmailAsync(request.Email);
        if (user is null || !user.IsActive) return null;
        if (!await userManager.CheckPasswordAsync(user, request.Password)) return null;

        var roles = await userManager.GetRolesAsync(user);
        var (token, expires) = jwt.GenerateAccessToken(user, roles);
        var refresh = jwt.GenerateRefreshToken();
        user.RefreshToken = refresh;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await userManager.UpdateAsync(user);

        return new AuthResultDto(token, refresh, expires, user.Id, user.Email!, user.FullName, roles);
    }
}

public class RefreshTokenHandler(UserManager<ApplicationUser> userManager, JwtService jwt)
    : IRequestHandler<RefreshTokenCommand, AuthResultDto?>
{
    public async Task<AuthResultDto?> Handle(RefreshTokenCommand request, CancellationToken ct)
    {
        var user = userManager.Users.FirstOrDefault(u => u.RefreshToken == request.RefreshToken);
        if (user is null || user.RefreshTokenExpiry < DateTime.UtcNow) return null;

        var roles = await userManager.GetRolesAsync(user);
        var (token, expires) = jwt.GenerateAccessToken(user, roles);
        var newRefresh = jwt.GenerateRefreshToken();
        user.RefreshToken = newRefresh;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await userManager.UpdateAsync(user);

        return new AuthResultDto(token, newRefresh, expires, user.Id, user.Email!, user.FullName, roles);
    }
}

public class LogoutHandler(UserManager<ApplicationUser> userManager)
    : IRequestHandler<LogoutCommand, bool>
{
    public async Task<bool> Handle(LogoutCommand request, CancellationToken ct)
    {
        var user = await userManager.FindByIdAsync(request.UserId);
        if (user is null) return false;
        user.RefreshToken = null; user.RefreshTokenExpiry = null;
        await userManager.UpdateAsync(user);
        return true;
    }
}
