using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class CinemaRequestDto
{
    [Required]
    [StringLength(100)]
    public string CinemaName { get; set; } = null!;

    [StringLength(200)]
    public string? Location { get; set; }

    [StringLength(20)]
    public string? Phone { get; set; }
}