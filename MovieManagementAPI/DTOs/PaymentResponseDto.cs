namespace MovieManagementAPI.DTOs;

public class PaymentResponseDto
{
    public int Id { get; set; }

    public int BookingId { get; set; }

    public string? UserName { get; set; }

    public decimal Amount { get; set; }

    public string? PaymentMethod { get; set; }

    public string? PaymentStatus { get; set; }

    public DateTime? PaymentDate { get; set; }
}