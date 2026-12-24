using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using MovieManagementAPI.Models;
using System.Security.Claims;

namespace MovieManagementAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class PaymentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public PaymentsController(ApplicationDbContext context)
    {
        _context = context;
    }
    // POST: api/payments
    [HttpPost]
    public async Task<ActionResult<PaymentResponseDto>> CreatePayment(
        PaymentRequestDto request)
    {
        // Get the logged-in user's ID
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out int userId))
            return Unauthorized();

        // Find the booking
        var booking = await _context.Bookings
            .Include(b => b.User)
            .FirstOrDefaultAsync(b => b.Id == request.BookingId);

        if (booking == null)
            return NotFound("Booking not found.");

        // Customers can only pay for their own bookings
        bool canPayForAnyBooking =
            User.IsInRole("Admin") ||
            User.IsInRole("Staff");

        if (!canPayForAnyBooking && booking.UserId != userId)
            return NotFound("Booking not found.");

        // Cannot pay for a cancelled booking
        if (booking.Status == "Cancelled")
            return BadRequest("Cannot pay for a cancelled booking.");

        // Check whether payment already exists
        bool paymentExists = await _context.Payments
            .AnyAsync(p => p.BookingId == request.BookingId);

        if (paymentExists)
            return Conflict("Payment already exists for this booking.");

        // Create payment
        var payment = new Payment
        {
            BookingId = booking.Id,
            Amount = booking.TotalPrice,
            PaymentMethod = request.PaymentMethod.Trim(),
            PaymentStatus = "Pending",
            PaymentDate = null
        };

        _context.Payments.Add(payment);

        await _context.SaveChangesAsync();

        // Prepare response
        var response = new PaymentResponseDto
        {
            Id = payment.Id,
            BookingId = payment.BookingId,
            UserName = booking.User.FullName,
            Amount = payment.Amount,
            PaymentMethod = payment.PaymentMethod,
            PaymentStatus = payment.PaymentStatus,
            PaymentDate = payment.PaymentDate
        };

        return StatusCode(201, response);
    }

    // GET: api/payments
    [HttpGet]
    public async Task<ActionResult<IEnumerable<PaymentResponseDto>>> GetAll()
    {
        var query = _context.Payments
            .AsNoTracking()
            .AsQueryable();

        bool canViewAll =
            User.IsInRole("Admin") ||
            User.IsInRole("Staff");

        // Customers can only see their own payments
        if (!canViewAll)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            query = query.Where(p => p.Booking.UserId == userId);
        }

        var payments = await query
            .Select(p => new PaymentResponseDto
            {
                Id = p.Id,
                BookingId = p.BookingId,
                UserName = p.Booking.User.FullName,
                Amount = p.Amount,
                PaymentMethod = p.PaymentMethod,
                PaymentStatus = p.PaymentStatus,
                PaymentDate = p.PaymentDate
            })
            .ToListAsync();

        return Ok(payments);
    }
    // GET: api/payments/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<PaymentResponseDto>> GetById(int id)
    {
        var query = _context.Payments
            .AsNoTracking()
            .AsQueryable();

        bool canViewAll =
            User.IsInRole("Admin") ||
            User.IsInRole("Staff");

        if (!canViewAll)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            query = query.Where(p => p.Booking.UserId == userId);
        }

        var payment = await query
            .Where(p => p.Id == id)
            .Select(p => new PaymentResponseDto
            {
                Id = p.Id,
                BookingId = p.BookingId,
                UserName = p.Booking.User.FullName,
                Amount = p.Amount,
                PaymentMethod = p.PaymentMethod,
                PaymentStatus = p.PaymentStatus,
                PaymentDate = p.PaymentDate
            })
            .FirstOrDefaultAsync();

        if (payment == null)
            return NotFound("Payment not found.");

        return Ok(payment);
    }

    // PUT: api/payments/{id}/confirm
    [HttpPut("{id}/confirm")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ConfirmPayment(int id)
    {
        var payment = await _context.Payments
            .Include(p => p.Booking)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (payment == null)
            return NotFound("Payment not found.");

        if (payment.PaymentStatus != "Pending")
            return BadRequest("Payment is not pending.");

        if (payment.Booking.Status == "Cancelled")
            return BadRequest("Cannot confirm payment for a cancelled booking.");

        // Update Payment
        payment.PaymentStatus = "Paid";
        payment.PaymentDate = DateTime.Now;

        // Update Booking
        payment.Booking.Status = "Confirmed";

        await _context.SaveChangesAsync();

        return Ok("Payment and booking confirmed successfully.");
    }
}