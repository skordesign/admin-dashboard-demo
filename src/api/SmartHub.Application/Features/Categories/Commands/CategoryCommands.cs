using MediatR;

namespace SmartHub.Application.Features.Categories.Commands;

public record CreateCategoryCommand(string Name, string? Description, string? IconClass, Guid? ParentId) : IRequest<Guid>;
public record UpdateCategoryCommand(Guid Id, string Name, string? Description, string? IconClass, Guid? ParentId) : IRequest<bool>;
public record DeleteCategoryCommand(Guid Id) : IRequest<bool>;
