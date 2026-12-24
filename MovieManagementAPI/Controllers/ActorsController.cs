using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using MovieManagementAPI.Models;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/actors")]
public class ActorsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ActorsController(ApplicationDbContext context)
    {
        _context = context;
    }
    // GET: api/actors
    [HttpGet]
    public async Task<IActionResult> GetAllActors()
    {
        var actors = await _context.Actors
            .AsNoTracking()
            .Select(a => new ActorResponseDto
            {
                Id = a.Id,
                FullName = a.FullName,
                Gender = a.Gender,
                DateOfBirth = a.DateOfBirth,
                Nationality = a.Nationality,
                MovieCount = a.Movies.Count()
            })
            .ToListAsync();

        return Ok(actors);
    }
    // GET: api/actors/1
    [HttpGet("{id}")]
    public async Task<IActionResult> GetActorById(int id)
    {
        var actor = await _context.Actors
            .AsNoTracking()
            .Where(a => a.Id == id)
            .Select(a => new ActorResponseDto
            {
                Id = a.Id,
                FullName = a.FullName,
                Gender = a.Gender,
                DateOfBirth = a.DateOfBirth,
                Nationality = a.Nationality,
                MovieCount = a.Movies.Count()
            })
            .FirstOrDefaultAsync();

        if (actor == null)
        {
            return NotFound(new { message = "Actor not found." });
        }

        return Ok(actor);
    }
    // POST: api/actors
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateActor(ActorRequestDto request)
    {
        var actor = new Actor
        {
            FullName = request.FullName,
            Gender = request.Gender,
            DateOfBirth = request.DateOfBirth,
            Nationality = request.Nationality
        };

        _context.Actors.Add(actor);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetActorById),
            new { id = actor.Id },
            new
            {
                message = "Actor created successfully.",
                id = actor.Id
            });
    }
    // PUT: api/actors/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateActor(
        int id, ActorRequestDto request)
    {
        var actor = await _context.Actors.FindAsync(id);

        if (actor == null)
        {
            return NotFound(new { message = "Actor not found." });
        }

        actor.FullName = request.FullName;
        actor.Gender = request.Gender;
        actor.DateOfBirth = request.DateOfBirth;
        actor.Nationality = request.Nationality;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Actor updated successfully." });
    }
    // DELETE: api/actors/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteActor(int id)
    {
        var actor = await _context.Actors.FindAsync(id);

        if (actor == null)
        {
            return NotFound(new { message = "Actor not found." });
        }

        bool hasMovies = await _context.Movies
            .AnyAsync(m => m.Actors.Any(a => a.Id == id));

        if (hasMovies)
        {
            return Conflict(new
            {
                message = "Cannot delete an actor who has movies."
            });
        }

        _context.Actors.Remove(actor);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Actor deleted successfully." });
    }
}