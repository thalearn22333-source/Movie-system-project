using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class ShowtimeRequestDto
{
    [Range(1, int.MaxValue)]
    public int MovieId { get; set; }

    [Range(1, int.MaxValue)]
    public int RoomId { get; set; }

    [Required]
    public DateTime StartTime { get; set; }

    [Required]
    public DateTime EndTime { get; set; }

    [Range(0, 1000)]
    public decimal Price { get; set; }
}