using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class DirectorRequestDto
{
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = null!;

    [StringLength(20)]
    public string? Gender { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    [StringLength(100)]
    public string? Nationality { get; set; }
}