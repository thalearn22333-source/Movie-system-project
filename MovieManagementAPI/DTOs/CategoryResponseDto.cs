namespace MovieManagementAPI.DTOs;

public class CategoryResponseDto
{
    public int Id { get; set; }

    public string CategoryName { get; set; } = null!;

    public string? Description { get; set; }

    public int MovieCount { get; set; }
}