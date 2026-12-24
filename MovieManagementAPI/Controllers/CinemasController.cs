using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using Microsoft.AspNetCore.Authorization;
using MovieManagementAPI.Models;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CinemasController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CinemasController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/cinemas
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CinemaResponseDto>>> GetAll()
    {
        var cinemas = await _context.Cinemas
            .AsNoTracking()
            .Select(c => new CinemaResponseDto
            {
                Id = c.Id,
                CinemaName = c.CinemaName,
                Location = c.Location,
                Phone = c.Phone,
                RoomCount = c.CinemaRooms.Count()
            })
            .ToListAsync();

        return Ok(cinemas);
    }
    // GET: api/cinemas/1
    [HttpGet("{id}")]
    public async Task<ActionResult<CinemaResponseDto>> GetById(int id)
    {
        var cinema = await _context.Cinemas
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new CinemaResponseDto
            {
                Id = c.Id,
                CinemaName = c.CinemaName,
                Location = c.Location,
                Phone = c.Phone,
                RoomCount = c.CinemaRooms.Count()
            })
            .FirstOrDefaultAsync();

        if (cinema == null)
        {
            return NotFound("Cinema not found.");
        }

        return Ok(cinema);
    }
    
    // POST: api/cinemas
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<CinemaResponseDto>> Create(CinemaRequestDto request)
    {
        var cinema = new Cinema
        {
            CinemaName = request.CinemaName,
            Location = request.Location,
            Phone = request.Phone
        };

        _context.Cinemas.Add(cinema);
        await _context.SaveChangesAsync();

        var response = new CinemaResponseDto
        {
            Id = cinema.Id,
            CinemaName = cinema.CinemaName,
            Location = cinema.Location,
            Phone = cinema.Phone,
            RoomCount = 0
        };

        return CreatedAtAction(
            nameof(GetById),
            new { id = cinema.Id },
            response
        );
    }
    // PUT: api/cinemas/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CinemaRequestDto request)
    {
        var cinema = await _context.Cinemas.FindAsync(id);

        if (cinema == null)
        {
            return NotFound("Cinema not found.");
        }

        cinema.CinemaName = request.CinemaName;
        cinema.Location = request.Location;
        cinema.Phone = request.Phone;

        await _context.SaveChangesAsync();

        return Ok("Cinema updated successfully.");
    }
    // DELETE: api/cinemas/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var cinema = await _context.Cinemas
            .FirstOrDefaultAsync(c => c.Id == id);

        if (cinema == null)
        {
            return NotFound("Cinema not found.");
        }

        // Check whether this cinema has rooms
        bool hasRooms = await _context.CinemaRooms
            .AnyAsync(r => r.CinemaId == id);

        if (hasRooms)
        {
            return Conflict("Cannot delete a cinema that has rooms.");
        }

        _context.Cinemas.Remove(cinema);
        await _context.SaveChangesAsync();

        return Ok("Cinema deleted successfully.");
    }
}