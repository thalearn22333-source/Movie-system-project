using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using MovieManagementAPI.Models;
using System.Security.Claims;
namespace MovieManagementAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class BookingsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public BookingsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/bookings
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BookingResponseDto>>> GetAll()
    {
        var query = _context.Bookings
            .AsNoTracking()
            .AsQueryable();

        // Admin and Staff can see all bookings
        bool canViewAll =
            User.IsInRole("Admin") ||
            User.IsInRole("Staff");

        // Customers can only see their own bookings
        if (!canViewAll)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            query = query.Where(b => b.UserId == userId);
        }

        var bookings = await query
            .Select(b => new BookingResponseDto
            {
                Id = b.Id,
                UserId = b.UserId,
                UserName = b.User.FullName,
                ShowtimeId = b.ShowtimeId,
                MovieTitle = b.Showtime.Movie.Title,
                CinemaName = b.Showtime.Room.Cinema.CinemaName,
                RoomName = b.Showtime.Room.RoomName,
                BookingDate = b.BookingDate,
                TotalPrice = b.TotalPrice,
                Status = b.Status,
                SeatIds = b.BookingDetails
                    .Select(bd => bd.SeatId)
                    .ToList()
            })
            .ToListAsync();

        return Ok(bookings);
    }
    // GET: api/bookings/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<BookingResponseDto>> GetById(int id)
    {
        var query = _context.Bookings
            .AsNoTracking()
            .AsQueryable();

        // Admin and Staff can access all bookings
        bool canViewAll =
            User.IsInRole("Admin") ||
            User.IsInRole("Staff");

        // Customers can only access their own bookings
        if (!canViewAll)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            query = query.Where(b => b.UserId == userId);
        }

        var booking = await query
            .Where(b => b.Id == id)
            .Select(b => new BookingResponseDto
            {
                Id = b.Id,
                UserId = b.UserId,
                UserName = b.User.FullName,
                ShowtimeId = b.ShowtimeId,
                MovieTitle = b.Showtime.Movie.Title,
                CinemaName = b.Showtime.Room.Cinema.CinemaName,
                RoomName = b.Showtime.Room.RoomName,
                BookingDate = b.BookingDate,
                TotalPrice = b.TotalPrice,
                Status = b.Status,
                SeatIds = b.BookingDetails
                    .Select(bd => bd.SeatId)
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (booking == null)
            return NotFound("Booking not found.");

        return Ok(booking);
    }

    // PUT: api/bookings/{id}/cancel
    [HttpPut("{id}/cancel")]
    public async Task<IActionResult> CancelBooking(int id)
    {
        var booking = await _context.Bookings
            .FirstOrDefaultAsync(b => b.Id == id);

        if (booking == null)
            return NotFound("Booking not found.");

        // Admin and Staff can cancel any booking
        bool canCancelAny =
            User.IsInRole("Admin") ||
            User.IsInRole("Staff");

        // Customers can only cancel their own bookings
        if (!canCancelAny)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            if (booking.UserId != userId)
                return NotFound("Booking not found.");
        }

        // Check whether booking is already cancelled
        if (booking.Status == "Cancelled")
            return BadRequest("This booking is already cancelled.");

        booking.Status = "Cancelled";

        await _context.SaveChangesAsync();

        return Ok("Booking cancelled successfully.");
    }
    // POST: api/bookings
    [HttpPost]
    public async Task<ActionResult<BookingResponseDto>> Create(
        BookingRequestDto request)
    {
        // Get logged-in User ID from JWT
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(userIdValue, out int userId))
        {
            return Unauthorized();
        }

        // Check SeatIds
        if (request.SeatIds == null || request.SeatIds.Count == 0)
        {
            return BadRequest("Please select at least one seat.");
        }

        if (request.SeatIds.Distinct().Count() != request.SeatIds.Count)
        {
            return BadRequest("Duplicate seat IDs are not allowed.");
        }

        // Check Showtime
        var showtime = await _context.Showtimes
            .FirstOrDefaultAsync(s => s.Id == request.ShowtimeId);

        if (showtime == null)
        {
            return BadRequest("Showtime does not exist.");
        }

        // Check whether all seats belong to the Showtime room
        var seats = await _context.Seats
            .Where(s => request.SeatIds.Contains(s.Id)
                     && s.RoomId == showtime.RoomId)
            .ToListAsync();

        if (seats.Count != request.SeatIds.Count)
        {
            return BadRequest("One or more seats are invalid.");
        }

        bool seatsAlreadyBooked = await _context.BookingDetails
    .AnyAsync(bd =>
        bd.ShowtimeId == request.ShowtimeId &&
        request.SeatIds.Contains(bd.SeatId) &&
        bd.Booking.Status != "Cancelled");

        if (seatsAlreadyBooked)
        {
            return Conflict("One or more seats are already booked.");
        }

        // Calculate total price
        decimal totalPrice = showtime.Price * seats.Count;

        // Create Booking
        var booking = new Booking
        {
            UserId = userId,
            ShowtimeId = request.ShowtimeId,
            BookingDate = DateTime.Now,
            TotalPrice = totalPrice,
            Status = "Pending"
        };

        _context.Bookings.Add(booking);

        await _context.SaveChangesAsync();

        // Create BookingDetails
        foreach (var seat in seats)
        {
            var detail = new BookingDetail
            {
                BookingId = booking.Id,
                ShowtimeId = request.ShowtimeId,
                SeatId = seat.Id,
                Price = showtime.Price
            };

            _context.BookingDetails.Add(detail);
        }

        await _context.SaveChangesAsync();

        var response = await _context.Bookings
    .AsNoTracking()
    .Where(b => b.Id == booking.Id)
    .Select(b => new BookingResponseDto
    {
        Id = b.Id,
        UserId = b.UserId,
        UserName = b.User.FullName,
        ShowtimeId = b.ShowtimeId,
        MovieTitle = b.Showtime.Movie.Title,
        CinemaName = b.Showtime.Room.Cinema.CinemaName,
        RoomName = b.Showtime.Room.RoomName,
        BookingDate = b.BookingDate,
        TotalPrice = b.TotalPrice,
        Status = b.Status,
        SeatIds = b.BookingDetails
            .Select(bd => bd.SeatId)
            .ToList()
    })
    .FirstAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = booking.Id },
            response
        );
    }
}