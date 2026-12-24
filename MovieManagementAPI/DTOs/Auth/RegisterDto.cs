using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class RegisterDto
{
    //	Field cannot be empty
    [Required]
    [StringLength(100)]
    public string FullName { get; set; } = null!;

    [Required]
    //	Validates email format
    [EmailAddress]
    public string Email { get; set; } = null!;

    [Required]
    [MinLength(8)]
    public string Password { get; set; } = null!;
}