namespace MovieManagementAPI.DTOs;

public class ReviewResponseDto
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public string? UserName { get; set; }

    public int MovieId { get; set; }

    public string? MovieTitle { get; set; }

    public decimal Rating { get; set; }

    public string? Comment { get; set; }

    public DateTime? CreatedAt { get; set; }
}