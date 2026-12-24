namespace MovieManagementAPI.DTOs;

public class DirectorResponseDto
{
    public int Id { get; set; }

    public string FullName { get; set; } = null!;

    public string? Gender { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public string? Nationality { get; set; }

    public int MovieCount { get; set; }
}