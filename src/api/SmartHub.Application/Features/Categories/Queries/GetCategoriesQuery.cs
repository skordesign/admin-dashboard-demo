using MediatR;

namespace SmartHub.Application.Features.Categories.Queries;

public record GetCategoriesQuery : IRequest<IEnumerable<CategoryDto>>;
public record GetCategoryByIdQuery(Guid Id) : IRequest<CategoryDto?>;

public record CategoryDto(Guid Id, string Name, string? Description, string? IconClass,
    Guid? ParentId, int ProductCount, IEnumerable<CategoryDto> Children);
