namespace MovieManagementAPI.DTOs;

public class ShowtimeResponseDto
{
    public int Id { get; set; }

    public int MovieId { get; set; }
    public string MovieTitle { get; set; } = null!;

    public int RoomId { get; set; }
    public string RoomName { get; set; } = null!;
    public string CinemaName { get; set; } = null!;

    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }

    public decimal Price { get; set; }
}