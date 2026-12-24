namespace MovieManagementAPI.DTOs;

public class MovieResponseDto
{
    public int Id { get; set; }

    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public int Duration { get; set; }

    public DateOnly? ReleaseDate { get; set; }

    public string? Poster { get; set; }

    public string? TrailerUrl { get; set; }

    public decimal? Rating { get; set; }

    public int CategoryId { get; set; }

    public string? CategoryName { get; set; }

    public int DirectorId { get; set; }

    public string? DirectorName { get; set; }
}