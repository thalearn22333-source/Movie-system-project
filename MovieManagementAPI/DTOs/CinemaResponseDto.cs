namespace MovieManagementAPI.DTOs;

public class CinemaResponseDto
{
    public int Id { get; set; }

    public string CinemaName { get; set; } = null!;

    public string? Location { get; set; }

    public string? Phone { get; set; }

    public int RoomCount { get; set; }
}