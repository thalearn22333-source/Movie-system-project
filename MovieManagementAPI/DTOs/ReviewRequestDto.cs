using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class ReviewRequestDto
{
    [Range(1, int.MaxValue)]
    public int MovieId { get; set; }

    [Range(0, 10)]
    public decimal Rating { get; set; }

    [MaxLength(1000)]
    public string? Comment { get; set; }
}