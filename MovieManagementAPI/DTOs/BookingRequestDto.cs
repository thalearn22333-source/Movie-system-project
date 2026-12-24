using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class BookingRequestDto
{
    [Range(1, int.MaxValue)]
    public int ShowtimeId { get; set; }

    [Required]
    public List<int> SeatIds { get; set; } = new();
}