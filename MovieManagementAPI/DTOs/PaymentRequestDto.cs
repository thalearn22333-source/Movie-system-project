using System.ComponentModel.DataAnnotations;

namespace MovieManagementAPI.DTOs;

public class PaymentRequestDto
{
    [Range(1, int.MaxValue)]
    public int BookingId { get; set; }

    [Required]
    [MaxLength(50)]
    public string PaymentMethod { get; set; } = null!;
}