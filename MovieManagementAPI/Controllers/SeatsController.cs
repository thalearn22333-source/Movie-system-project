using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using Microsoft.AspNetCore.Authorization;
using MovieManagementAPI.Models;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SeatsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SeatsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/seats
    [HttpGet]
    public async Task<ActionResult<IEnumerable<SeatResponseDto>>> GetAll()
    {
        var seats = await _context.Seats
            .AsNoTracking()
            .Select(s => new SeatResponseDto
            {
                Id = s.Id,
                SeatNumber = s.SeatNumber,
                SeatType = s.SeatType,
                RoomId = s.RoomId,
                RoomName = s.Room.RoomName,
                CinemaName = s.Room.Cinema.CinemaName
            })
            .ToListAsync();

        return Ok(seats);
    }
    // GET: api/seats/1
    [HttpGet("{id}")]
    public async Task<ActionResult<SeatResponseDto>> GetById(int id)
    {
        var seat = await _context.Seats
            .AsNoTracking()
            .Where(s => s.Id == id)
            .Select(s => new SeatResponseDto
            {
                Id = s.Id,
                SeatNumber = s.SeatNumber,
                SeatType = s.SeatType,
                RoomId = s.RoomId,
                RoomName = s.Room.RoomName,
                CinemaName = s.Room.Cinema.CinemaName
            })
            .FirstOrDefaultAsync();

        if (seat == null)
        {
            return NotFound("Seat not found.");
        }

        return Ok(seat);
    }
    // POST: api/seats
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<SeatResponseDto>> Create(SeatRequestDto request)
    {
        // Check whether the room exists
        var room = await _context.CinemaRooms
            .Include(r => r.Cinema)
            .FirstOrDefaultAsync(r => r.Id == request.RoomId);

        if (room == null)
        {
            return BadRequest("Cinema room does not exist.");
        }

        var seat = new Seat
        {
            SeatNumber = request.SeatNumber,
            SeatType = request.SeatType,
            RoomId = request.RoomId
        };

        _context.Seats.Add(seat);
        await _context.SaveChangesAsync();

        var response = new SeatResponseDto
        {
            Id = seat.Id,
            SeatNumber = seat.SeatNumber,
            SeatType = seat.SeatType,
            RoomId = seat.RoomId,
            RoomName = room.RoomName,
            CinemaName = room.Cinema.CinemaName
        };

        return CreatedAtAction(
            nameof(GetAll),
            new { },
            response
        );
    }
    // PUT: api/seats/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, SeatRequestDto request)
    {
        var seat = await _context.Seats.FindAsync(id);

        if (seat == null)
        {
            return NotFound("Seat not found.");
        }

        // Check whether the room exists
        var roomExists = await _context.CinemaRooms
            .AnyAsync(r => r.Id == request.RoomId);

        if (!roomExists)
        {
            return BadRequest("Cinema room does not exist.");
        }

        seat.SeatNumber = request.SeatNumber;
        seat.SeatType = request.SeatType;
        seat.RoomId = request.RoomId;

        await _context.SaveChangesAsync();

        return Ok("Seat updated successfully.");
    }
    // DELETE: api/seats/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var seat = await _context.Seats
            .FirstOrDefaultAsync(s => s.Id == id);

        if (seat == null)
        {
            return NotFound("Seat not found.");
        }

        // Check whether this seat has booking details
        bool hasBookings = await _context.BookingDetails
            .AnyAsync(bd => bd.SeatId == id);

        if (hasBookings)
        {
            return Conflict("Cannot delete a seat that has booking records.");
        }

        _context.Seats.Remove(seat);
        await _context.SaveChangesAsync();

        return Ok("Seat deleted successfully.");
    }
}