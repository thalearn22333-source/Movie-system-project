using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using Microsoft.AspNetCore.Authorization;
using MovieManagementAPI.Models;
// using Microsoft.AspNetCore.Authorization;
namespace MovieManagementAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class ShowtimesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ShowtimesController(ApplicationDbContext context)
    {
        _context = context;
    }
    // GET: api/showtimes
    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ShowtimeResponseDto>>> GetAll()
    {
        var showtimes = await _context.Showtimes
            .AsNoTracking()
            .Select(s => new ShowtimeResponseDto
            {
                Id = s.Id,

                MovieId = s.MovieId,
                MovieTitle = s.Movie.Title,

                RoomId = s.RoomId,
                RoomName = s.Room.RoomName,
                CinemaName = s.Room.Cinema.CinemaName,

                StartTime = s.StartTime,
                EndTime = s.EndTime,
                Price = s.Price
            })
            .ToListAsync();

        return Ok(showtimes);
    }

    // GET: api/showtimes/1
    [AllowAnonymous]
    [HttpGet("{id}")]
    public async Task<ActionResult<ShowtimeResponseDto>> GetById(int id)
    {
        var showtime = await _context.Showtimes
            .AsNoTracking()
            .Where(s => s.Id == id)
            .Select(s => new ShowtimeResponseDto
            {
                Id = s.Id,

                MovieId = s.MovieId,
                MovieTitle = s.Movie.Title,

                RoomId = s.RoomId,
                RoomName = s.Room.RoomName,
                CinemaName = s.Room.Cinema.CinemaName,

                StartTime = s.StartTime,
                EndTime = s.EndTime,
                Price = s.Price
            })
            .FirstOrDefaultAsync();

        if (showtime == null)
        {
            return NotFound("Showtime not found.");
        }

        return Ok(showtime);
    }
    // POST: api/showtimes
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ShowtimeResponseDto>> Create(
        ShowtimeRequestDto request)
    {
        // Validate time
        if (request.EndTime <= request.StartTime)
        {
            return BadRequest("EndTime must be later than StartTime.");
        }

        // Check Movie
        var movie = await _context.Movies
            .FirstOrDefaultAsync(m => m.Id == request.MovieId);

        if (movie == null)
        {
            return BadRequest("Movie does not exist.");
        }

        // Check Cinema Room
        var room = await _context.CinemaRooms
            .Include(r => r.Cinema)
            .FirstOrDefaultAsync(r => r.Id == request.RoomId);

        if (room == null)
        {
            return BadRequest("Cinema room does not exist.");
        }

        // Create Showtime
        var showtime = new Showtime
        {
            MovieId = request.MovieId,
            RoomId = request.RoomId,
            StartTime = request.StartTime,
            EndTime = request.EndTime,
            Price = request.Price
        };

        _context.Showtimes.Add(showtime);
        await _context.SaveChangesAsync();

        // Response
        var response = new ShowtimeResponseDto
        {
            Id = showtime.Id,
            MovieId = showtime.MovieId,
            MovieTitle = movie.Title,
            RoomId = showtime.RoomId,
            RoomName = room.RoomName,
            CinemaName = room.Cinema.CinemaName,
            StartTime = showtime.StartTime,
            EndTime = showtime.EndTime,
            Price = showtime.Price
        };

        return CreatedAtAction(
            nameof(GetById),
            new { id = showtime.Id },
            response
        );
    }
    // PUT: api/showtimes/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, ShowtimeRequestDto request)
    {
        var showtime = await _context.Showtimes
            .FirstOrDefaultAsync(s => s.Id == id);

        if (showtime == null)
        {
            return NotFound("Showtime not found.");
        }

        // Validate time
        if (request.EndTime <= request.StartTime)
        {
            return BadRequest("EndTime must be later than StartTime.");
        }

        // Check Movie
        bool movieExists = await _context.Movies
            .AnyAsync(m => m.Id == request.MovieId);

        if (!movieExists)
        {
            return BadRequest("Movie does not exist.");
        }

        // Check Cinema Room
        bool roomExists = await _context.CinemaRooms
            .AnyAsync(r => r.Id == request.RoomId);

        if (!roomExists)
        {
            return BadRequest("Cinema room does not exist.");
        }

        showtime.MovieId = request.MovieId;
        showtime.RoomId = request.RoomId;
        showtime.StartTime = request.StartTime;
        showtime.EndTime = request.EndTime;
        showtime.Price = request.Price;

        await _context.SaveChangesAsync();

        return Ok("Showtime updated successfully.");
    }
    // DELETE: api/showtimes/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var showtime = await _context.Showtimes
            .FirstOrDefaultAsync(s => s.Id == id);

        if (showtime == null)
        {
            return NotFound("Showtime not found.");
        }

        // Check related bookings
        bool hasBookings = await _context.Bookings
            .AnyAsync(b => b.ShowtimeId == id);

        if (hasBookings)
        {
            return Conflict("Cannot delete a showtime that has booking records.");
        }

        _context.Showtimes.Remove(showtime);
        await _context.SaveChangesAsync();

        return Ok("Showtime deleted successfully.");
    }
}