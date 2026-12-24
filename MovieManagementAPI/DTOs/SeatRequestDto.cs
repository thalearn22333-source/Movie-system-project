using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class SeatRequestDto
{
    [Required]
    [StringLength(20)]
    public string SeatNumber { get; set; } = null!;

    [StringLength(50)]
    public string? SeatType { get; set; }

    [Range(1, int.MaxValue)]
    public int RoomId { get; set; }
}