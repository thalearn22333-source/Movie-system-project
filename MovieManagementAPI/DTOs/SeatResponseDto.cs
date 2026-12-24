namespace MovieManagementAPI.DTOs;

public class SeatResponseDto
{
    public int Id { get; set; }

    public string SeatNumber { get; set; } = null!;

    public string? SeatType { get; set; }

    public int RoomId { get; set; }

    public string RoomName { get; set; } = null!;

    public string CinemaName { get; set; } = null!;
}