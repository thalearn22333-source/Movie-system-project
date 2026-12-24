using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class MovieRequestDto
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    [Range(1, 1000)]
    public int Duration { get; set; }

    public DateOnly? ReleaseDate { get; set; }

    public string? Poster { get; set; }

    public string? TrailerUrl { get; set; }

    [Range(0, 10)]
    public decimal? Rating { get; set; }

    [Range(1, int.MaxValue)]
    public int CategoryId { get; set; }

    [Range(1, int.MaxValue)]
    public int DirectorId { get; set; }
}