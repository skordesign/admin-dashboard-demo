using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SmartHub.Application.Features.Users.Commands;
using SmartHub.Application.Features.Users.Queries;
using SmartHub.Domain.Entities;

namespace SmartHub.Infrastructure.Handlers.Users;

public class GetUsersHandler(UserManager<ApplicationUser> userManager)
    : IRequestHandler<GetUsersQuery, IEnumerable<UserDto>>
{
    public async Task<IEnumerable<UserDto>> Handle(GetUsersQuery request, CancellationToken ct)
    {
        var users = await userManager.Users.ToListAsync(ct);
        var result = new List<UserDto>();
        foreach (var u in users)
        {
            var roles = await userManager.GetRolesAsync(u);
            result.Add(new UserDto(u.Id, u.Email!, u.FirstName, u.LastName, u.FullName, u.IsActive, roles,
                DateTime.UtcNow));
        }
        return result;
    }
}

public class GetUserByIdHandler(UserManager<ApplicationUser> userManager)
    : IRequestHandler<GetUserByIdQuery, UserDto?>
{
    public async Task<UserDto?> Handle(GetUserByIdQuery request, CancellationToken ct)
    {
        var u = await userManager.FindByIdAsync(request.Id);
        if (u is null) return null;
        var roles = await userManager.GetRolesAsync(u);
        return new UserDto(u.Id, u.Email!, u.FirstName, u.LastName, u.FullName, u.IsActive, roles, DateTime.UtcNow);
    }
}

public class CreateUserHandler(UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    : IRequestHandler<CreateUserCommand, string>
{
    public async Task<string> Handle(CreateUserCommand request, CancellationToken ct)
    {
        var user = new ApplicationUser { Email = request.Email, UserName = request.Email, FirstName = request.FirstName, LastName = request.LastName };
        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded) throw new InvalidOperationException(string.Join(", ", result.Errors.Select(e => e.Description)));
        foreach (var role in request.Roles)
        {
            if (!await roleManager.RoleExistsAsync(role)) await roleManager.CreateAsync(new IdentityRole(role));
            await userManager.AddToRoleAsync(user, role);
        }
        return user.Id;
    }
}

public class UpdateUserHandler(UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
    : IRequestHandler<UpdateUserCommand, bool>
{
    public async Task<bool> Handle(UpdateUserCommand request, CancellationToken ct)
    {
        var u = await userManager.FindByIdAsync(request.Id);
        if (u is null) return false;
        u.FirstName = request.FirstName; u.LastName = request.LastName; u.IsActive = request.IsActive;
        await userManager.UpdateAsync(u);
        var currentRoles = await userManager.GetRolesAsync(u);
        await userManager.RemoveFromRolesAsync(u, currentRoles);
        foreach (var role in request.Roles)
        {
            if (!await roleManager.RoleExistsAsync(role)) await roleManager.CreateAsync(new IdentityRole(role));
            await userManager.AddToRoleAsync(u, role);
        }
        return true;
    }
}

public class DeleteUserHandler(UserManager<ApplicationUser> userManager)
    : IRequestHandler<DeleteUserCommand, bool>
{
    public async Task<bool> Handle(DeleteUserCommand request, CancellationToken ct)
    {
        var u = await userManager.FindByIdAsync(request.Id);
        if (u is null) return false;
        await userManager.DeleteAsync(u);
        return true;
    }
}
