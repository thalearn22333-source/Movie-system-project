using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using Microsoft.AspNetCore.Authorization;
using MovieManagementAPI.Models;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CinemaRoomsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CinemaRoomsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/cinemarooms
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CinemaRoomResponseDto>>> GetAll()
    {
        var rooms = await _context.CinemaRooms
            .AsNoTracking()
            .Select(r => new CinemaRoomResponseDto
            {
                Id = r.Id,
                RoomName = r.RoomName,
                CinemaId = r.CinemaId,
                CinemaName = r.Cinema.CinemaName,
                SeatCount = r.Seats.Count()
            })
            .ToListAsync();

        return Ok(rooms);
    }
    // GET: api/cinemarooms/1
    [HttpGet("{id}")]
    public async Task<ActionResult<CinemaRoomResponseDto>> GetById(int id)
    {
        var room = await _context.CinemaRooms
            .AsNoTracking()
            .Where(r => r.Id == id)
            .Select(r => new CinemaRoomResponseDto
            {
                Id = r.Id,
                RoomName = r.RoomName,
                CinemaId = r.CinemaId,
                CinemaName = r.Cinema.CinemaName,
                SeatCount = r.Seats.Count()
            })
            .FirstOrDefaultAsync();

        if (room == null)
        {
            return NotFound("Cinema room not found.");
        }

        return Ok(room);
    }
    // POST: api/cinemarooms
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<CinemaRoomResponseDto>> Create(
        CinemaRoomRequestDto request)
    {
        // Check whether cinema exists
        var cinemaExists = await _context.Cinemas
            .AnyAsync(c => c.Id == request.CinemaId);

        if (!cinemaExists)
        {
            return BadRequest("Cinema does not exist.");
        }

        var room = new CinemaRoom
        {
            RoomName = request.RoomName,
            CinemaId = request.CinemaId
        };

        _context.CinemaRooms.Add(room);
        await _context.SaveChangesAsync();

        var response = new CinemaRoomResponseDto
        {
            Id = room.Id,
            RoomName = room.RoomName,
            CinemaId = room.CinemaId,
            CinemaName = (await _context.Cinemas
                .Where(c => c.Id == room.CinemaId)
                .Select(c => c.CinemaName)
                .FirstAsync()),
            SeatCount = 0
        };

        return CreatedAtAction(
            nameof(GetAll),
            new { },
            response
        );
    }
    // PUT: api/cinemarooms/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id,
        CinemaRoomRequestDto request)
    {
        var room = await _context.CinemaRooms.FindAsync(id);

        if (room == null)
        {
            return NotFound("Cinema room not found.");
        }

        // Check whether the new CinemaId exists
        var cinemaExists = await _context.Cinemas
            .AnyAsync(c => c.Id == request.CinemaId);

        if (!cinemaExists)
        {
            return BadRequest("Cinema does not exist.");
        }

        room.RoomName = request.RoomName;
        room.CinemaId = request.CinemaId;

        await _context.SaveChangesAsync();

        return Ok("Cinema room updated successfully.");
    }
    // DELETE: api/cinemarooms/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var room = await _context.CinemaRooms
            .FirstOrDefaultAsync(r => r.Id == id);

        if (room == null)
        {
            return NotFound("Cinema room not found.");
        }

        // Check whether this room has seats
        bool hasSeats = await _context.Seats
            .AnyAsync(s => s.RoomId == id);

        if (hasSeats)
        {
            return Conflict("Cannot delete a room that has seats.");
        }

        // Check whether this room has showtimes
        bool hasShowtimes = await _context.Showtimes
            .AnyAsync(s => s.RoomId == id);

        if (hasShowtimes)
        {
            return Conflict("Cannot delete a room that has showtimes.");
        }

        _context.CinemaRooms.Remove(room);
        await _context.SaveChangesAsync();

        return Ok("Cinema room deleted successfully.");
    }
}