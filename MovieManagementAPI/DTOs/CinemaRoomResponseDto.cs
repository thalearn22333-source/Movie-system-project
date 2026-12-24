namespace MovieManagementAPI.DTOs;

public class CinemaRoomResponseDto
{
    public int Id { get; set; }

    public string RoomName { get; set; } = null!;

    public int CinemaId { get; set; }

    public string CinemaName { get; set; } = null!;

    public int SeatCount { get; set; }
}