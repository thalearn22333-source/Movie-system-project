namespace MovieManagementAPI.DTOs;

public class BookingResponseDto
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public string UserName { get; set; } = null!;

    public int ShowtimeId { get; set; }
    public string MovieTitle { get; set; } = null!;
    public string CinemaName { get; set; } = null!;
    public string RoomName { get; set; } = null!;

    public DateTime? BookingDate { get; set; }

    public decimal TotalPrice { get; set; }

    public string? Status { get; set; }

    public List<int> SeatIds { get; set; } = new();
}