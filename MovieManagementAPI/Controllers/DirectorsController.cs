using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using MovieManagementAPI.Models;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/directors")]
public class DirectorsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DirectorsController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/directors
    [HttpGet]
    public async Task<IActionResult> GetAllDirectors()
    {
        var directors = await _context.Directors
            .AsNoTracking()
            .Select(d => new DirectorResponseDto
            {
                Id = d.Id,
                FullName = d.FullName,
                Gender = d.Gender,
                DateOfBirth = d.DateOfBirth,
                Nationality = d.Nationality,
                MovieCount = d.Movies.Count()
            })
            .ToListAsync();

        return Ok(directors);
    }
    // GET: api/directors/1
    [HttpGet("{id}")]
    public async Task<IActionResult> GetDirectorById(int id)
    {
        var director = await _context.Directors
            .AsNoTracking()
            .Where(d => d.Id == id)
            .Select(d => new DirectorResponseDto
            {
                Id = d.Id,
                FullName = d.FullName,
                Gender = d.Gender,
                DateOfBirth = d.DateOfBirth,
                Nationality = d.Nationality,
                MovieCount = d.Movies.Count()
            })
            .FirstOrDefaultAsync();

        if (director == null)
        {
            return NotFound(new { message = "Director not found." });
        }

        return Ok(director);
    }
    // POST: api/directors
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateDirector(DirectorRequestDto request)
    {
        var director = new Director
        {
            FullName = request.FullName,
            Gender = request.Gender,
            DateOfBirth = request.DateOfBirth,
            Nationality = request.Nationality
        };

        _context.Directors.Add(director);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetDirectorById),
            new { id = director.Id },
            new
            {
                message = "Director created successfully.",
                id = director.Id
            });
    }
    // PUT: api/directors/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateDirector(
        int id, DirectorRequestDto request)
    {
        var director = await _context.Directors.FindAsync(id);

        if (director == null)
        {
            return NotFound(new { message = "Director not found." });
        }

        director.FullName = request.FullName;
        director.Gender = request.Gender;
        director.DateOfBirth = request.DateOfBirth;
        director.Nationality = request.Nationality;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Director updated successfully." });
    }
    // DELETE: api/directors/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteDirector(int id)
    {
        var director = await _context.Directors.FindAsync(id);

        if (director == null)
        {
            return NotFound(new { message = "Director not found." });
        }

        bool hasMovies = await _context.Movies
            .AnyAsync(m => m.DirectorId == id);

        if (hasMovies)
        {
            return Conflict(new
            {
                message = "Cannot delete a director who has movies."
            });
        }

        _context.Directors.Remove(director);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Director deleted successfully." });
    }
}