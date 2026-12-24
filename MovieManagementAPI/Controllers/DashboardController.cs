using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Staff")]
public class DashboardController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DashboardController(ApplicationDbContext context)
    {
        _context = context;
    }
    // GET: api/dashboard/statistics
    [HttpGet("statistics")]
    public async Task<IActionResult> GetStatistics()
    {
        var totalMovies = await _context.Movies.CountAsync();

        var totalBookings = await _context.Bookings.CountAsync();

        var totalCustomers = await _context.Users
            .CountAsync(u => u.Role == "Customer");

        var totalRevenue = await _context.Payments
            .Where(p => p.PaymentStatus == "Paid")
            .SumAsync(p => (decimal?)p.Amount) ?? 0;

        return Ok(new
        {
            totalMovies,
            totalBookings,
            totalCustomers,
            totalRevenue
        });
    }
    // GET: api/dashboard/booking-status
    [HttpGet("booking-status")]
    public async Task<IActionResult> GetBookingStatus()
    {
        var pending = await _context.Bookings
            .CountAsync(b => b.Status == "Pending");

        var confirmed = await _context.Bookings
            .CountAsync(b => b.Status == "Confirmed");

        var cancelled = await _context.Bookings
            .CountAsync(b => b.Status == "Cancelled");

        return Ok(new
        {
            pending,
            confirmed,
            cancelled
        });
    }
    // GET: api/dashboard/popular-movies
    [HttpGet("popular-movies")]
    public async Task<IActionResult> GetPopularMovies()
    {
        var popularMovies = await _context.Bookings
            .GroupBy(b => new
            {
                b.Showtime.MovieId,
                b.Showtime.Movie.Title
            })
            .Select(g => new
            {
                movieId = g.Key.MovieId,
                movieTitle = g.Key.Title,
                bookingCount = g.Count()
            })
            .OrderByDescending(m => m.bookingCount)
            .Take(10)
            .ToListAsync();

        return Ok(popularMovies);
    }
    // GET: api/dashboard/monthly-revenue
    [HttpGet("monthly-revenue")]
    public async Task<IActionResult> GetMonthlyRevenue()
    {
        var monthlyRevenue = await _context.Payments
            .Where(p =>
                p.PaymentStatus == "Paid" &&
                p.PaymentDate != null)
            .GroupBy(p => new
            {
                Year = p.PaymentDate!.Value.Year,
                Month = p.PaymentDate!.Value.Month
            })
            .Select(g => new
            {
                year = g.Key.Year,
                month = g.Key.Month,
                totalRevenue = g.Sum(p => p.Amount)
            })
            .OrderBy(r => r.year)
            .ThenBy(r => r.month)
            .ToListAsync();

        return Ok(monthlyRevenue);
    }
    [HttpGet("revenue-report")]
    public async Task<IActionResult> GetRevenueReport(
    [FromQuery] int? year,
    [FromQuery] int? month)
    {
        var query = _context.Payments
            .Where(p =>
                p.PaymentStatus == "Paid" &&
                p.PaymentDate != null);

        if (year.HasValue)
        {
            query = query.Where(p => p.PaymentDate!.Value.Year == year.Value);
        }

        if (month.HasValue)
        {
            query = query.Where(p => p.PaymentDate!.Value.Month == month.Value);
        }

        var report = await query
            .GroupBy(p => new
            {
                Year = p.PaymentDate!.Value.Year,
                Month = p.PaymentDate!.Value.Month
            })
            .Select(g => new
            {
                year = g.Key.Year,
                month = g.Key.Month,
                totalPayments = g.Count(),
                totalRevenue = g.Sum(p => p.Amount)
            })
            .OrderBy(r => r.year)
            .ThenBy(r => r.month)
            .ToListAsync();

        return Ok(report);
    }

    [HttpGet("booking-report")]
    public async Task<IActionResult> GetBookingReport(
        [FromQuery] int? year,
        [FromQuery] int? month,
        [FromQuery] string? status)
    {
        var query = _context.Bookings
            .Include(b => b.User)
            .Include(b => b.Showtime)
                .ThenInclude(s => s.Movie)
            .AsQueryable();

        // Filter by year
        if (year.HasValue)
        {
            query = query.Where(b =>
                b.BookingDate.HasValue &&
                b.BookingDate.Value.Year == year.Value);
        }

        // Filter by month
        if (month.HasValue)
        {
            query = query.Where(b =>
                b.BookingDate.HasValue &&
                b.BookingDate.Value.Month == month.Value);
        }

        // Filter by booking status
        if (!string.IsNullOrWhiteSpace(status))
        {
            query = query.Where(b => b.Status == status);
        }

        var report = await query
            .OrderByDescending(b => b.BookingDate)
            .Select(b => new
            {
                bookingId = b.Id,
                customerName = b.User.FullName,
                movieTitle = b.Showtime.Movie.Title,
                bookingDate = b.BookingDate,
                status = b.Status,
                totalAmount = b.TotalPrice
            })
            .ToListAsync();

        return Ok(report);
    }
    [HttpGet("movie-popularity-report")]
    public async Task<IActionResult> GetMoviePopularityReport(
    [FromQuery] int? year,
    [FromQuery] int? month)
    {
        var query = _context.Bookings
            .Include(b => b.Showtime)
            .ThenInclude(s => s.Movie)
            .AsQueryable();

        if (year.HasValue)
        {
            query = query.Where(b =>
                b.BookingDate.HasValue &&
                b.BookingDate.Value.Year == year.Value);
        }

        if (month.HasValue)
        {
            query = query.Where(b =>
                b.BookingDate.HasValue &&
                b.BookingDate.Value.Month == month.Value);
        }

        var report = await query
            .GroupBy(b => new
            {
                b.Showtime.MovieId,
                MovieTitle = b.Showtime.Movie.Title
            })
            .Select(g => new
            {
                movieId = g.Key.MovieId,
                movieTitle = g.Key.MovieTitle,

                bookingCount = g.Count(b =>
                    b.Status != "Cancelled"),

                totalRevenue = g.Sum(b =>
                    b.Status == "Confirmed"
                        ? b.TotalPrice
                        : 0)
            })
            .OrderByDescending(m => m.bookingCount)
            .ToListAsync();

        return Ok(report);
    }
    // GET: api/dashboard/payment-report
    [HttpGet("payment-report")]
    public async Task<IActionResult> GetPaymentReport(
        [FromQuery] int? year,
        [FromQuery] int? month,
        [FromQuery] string? paymentStatus)
    {
        var query = _context.Payments
            .Include(p => p.Booking)
                .ThenInclude(b => b.User)
            .Include(p => p.Booking)
                .ThenInclude(b => b.Showtime)
                    .ThenInclude(s => s.Movie)
            .AsQueryable();

        // Filter by year
        if (year.HasValue)
        {
            query = query.Where(p =>
                p.PaymentDate.HasValue &&
                p.PaymentDate.Value.Year == year.Value);
        }

        // Filter by month
        if (month.HasValue)
        {
            query = query.Where(p =>
                p.PaymentDate.HasValue &&
                p.PaymentDate.Value.Month == month.Value);
        }

        // Filter by payment status
        if (!string.IsNullOrWhiteSpace(paymentStatus))
        {
            query = query.Where(p =>
                p.PaymentStatus == paymentStatus);
        }

        var report = await query
            .OrderByDescending(p => p.PaymentDate)
            .Select(p => new
            {
                paymentId = p.Id,
                bookingId = p.BookingId,
                customerName = p.Booking.User.FullName,
                movieTitle = p.Booking.Showtime.Movie.Title,
                paymentMethod = p.PaymentMethod,
                paymentStatus = p.PaymentStatus,
                amount = p.Amount,
                paymentDate = p.PaymentDate
            })
            .ToListAsync();

        return Ok(report);
    }
    // GET: api/dashboard/customer-report
    [HttpGet("customer-report")]
    public async Task<IActionResult> GetCustomerReport(
        [FromQuery] int? year,
        [FromQuery] int? month)
    {
        var query = _context.Users
            .Where(u => u.Role == "Customer")
            .AsQueryable();

        if (year.HasValue || month.HasValue)
        {
            query = query.Where(u => u.Bookings.Any(b =>
                (!year.HasValue ||
                 (b.BookingDate.HasValue &&
                  b.BookingDate.Value.Year == year.Value)) &&
                (!month.HasValue ||
                 (b.BookingDate.HasValue &&
                  b.BookingDate.Value.Month == month.Value))));
        }

        var report = await query
            .Select(u => new
            {
                customerId = u.Id,
                customerName = u.FullName,
                email = u.Email,

                totalBookings = u.Bookings.Count(b =>
                    (!year.HasValue ||
                     (b.BookingDate.HasValue &&
                      b.BookingDate.Value.Year == year.Value)) &&
                    (!month.HasValue ||
                     (b.BookingDate.HasValue &&
                      b.BookingDate.Value.Month == month.Value))),

                confirmedBookings = u.Bookings.Count(b =>
                    b.Status == "Confirmed" &&
                    (!year.HasValue ||
                     (b.BookingDate.HasValue &&
                      b.BookingDate.Value.Year == year.Value)) &&
                    (!month.HasValue ||
                     (b.BookingDate.HasValue &&
                      b.BookingDate.Value.Month == month.Value))),

                cancelledBookings = u.Bookings.Count(b =>
                    b.Status == "Cancelled" &&
                    (!year.HasValue ||
                     (b.BookingDate.HasValue &&
                      b.BookingDate.Value.Year == year.Value)) &&
                    (!month.HasValue ||
                     (b.BookingDate.HasValue &&
                      b.BookingDate.Value.Month == month.Value))),

                totalSpent = u.Bookings
                    .Where(b =>
                        b.Status == "Confirmed" &&
                        (!year.HasValue ||
                         (b.BookingDate.HasValue &&
                          b.BookingDate.Value.Year == year.Value)) &&
                        (!month.HasValue ||
                         (b.BookingDate.HasValue &&
                          b.BookingDate.Value.Month == month.Value)))
                    .SelectMany(b => b.BookingDetails)
                    .Sum(d => (decimal?)d.Price) ?? 0
            })
            .OrderByDescending(c => c.totalSpent)
            .ToListAsync();

        return Ok(report);
    }
}