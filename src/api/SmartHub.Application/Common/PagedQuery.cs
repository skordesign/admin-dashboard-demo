namespace SmartHub.Application.Common;

public record PagedQuery(int Page = 1, int PageSize = 10, string? Search = null, string? SortField = null, string? SortOrder = "asc");
