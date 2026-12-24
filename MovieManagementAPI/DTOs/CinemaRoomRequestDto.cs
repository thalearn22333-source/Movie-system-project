using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class CinemaRoomRequestDto
{
    [Required]
    [StringLength(100)]
    public string RoomName { get; set; } = null!;

    [Range(1, int.MaxValue)]
    public int CinemaId { get; set; }
}