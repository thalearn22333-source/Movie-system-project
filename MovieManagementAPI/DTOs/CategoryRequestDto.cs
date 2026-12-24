using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class CategoryRequestDto
{
    [Required]
    [StringLength(100)]
    public string CategoryName { get; set; } = null!;

    public string? Description { get; set; }
}