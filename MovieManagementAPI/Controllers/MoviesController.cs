using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using MovieManagementAPI.Models;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/movies")]
public class MovieController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public MovieController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/movies
    [HttpGet]
    public async Task<IActionResult> GetAllMovies()
    {
        var movies = await _context.Movies
            .AsNoTracking()
    .Select(m => new MovieResponseDto
    {
        Id = m.Id,
        Title = m.Title,
        Description = m.Description,
        Duration = m.Duration,
        ReleaseDate = m.ReleaseDate,
        Poster = m.Poster,
        TrailerUrl = m.TrailerUrl,
        Rating = m.Rating,
        CategoryId = m.CategoryId,
        CategoryName = m.Category.CategoryName,
        DirectorId = m.DirectorId,
        DirectorName = m.Director.FullName
    })
            .ToListAsync();

        return Ok(movies);
    }

    // GET: api/movie/1
    [HttpGet("{id}")]
    public async Task<IActionResult> GetMovieById(int id)
    {
        var movie = await _context.Movies
            .AsNoTracking()
            .Include(m => m.Category)
            .Include(m => m.Director)
            .Where(m => m.Id == id)
            .Select(m => new MovieResponseDto
            {
                Id = m.Id,
                Title = m.Title,
                Description = m.Description,
                Duration = m.Duration,
                ReleaseDate = m.ReleaseDate,
                Poster = m.Poster,
                TrailerUrl = m.TrailerUrl,
                Rating = m.Rating,
                CategoryId = m.CategoryId,
                CategoryName = m.Category.CategoryName,
                DirectorId = m.DirectorId,
                DirectorName = m.Director.FullName
            })
            .FirstOrDefaultAsync();

        if (movie == null)
        {
            return NotFound(new { message = "Movie not found." });
        }

        return Ok(movie);
    }

    // POST: api/movie
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateMovie(MovieRequestDto request)
    {
        bool categoryExists = await _context.Categories
            .AnyAsync(c => c.Id == request.CategoryId);

        bool directorExists = await _context.Directors
            .AnyAsync(d => d.Id == request.DirectorId);

        if (!categoryExists || !directorExists)
        {
            return BadRequest(new
            {
                message = "Invalid CategoryId or DirectorId."
            });
        }

        var movie = new Movie
        {
            Title = request.Title,
            Description = request.Description,
            Duration = request.Duration,
            ReleaseDate = request.ReleaseDate,
            Poster = request.Poster,
            TrailerUrl = request.TrailerUrl,
            Rating = request.Rating,
            CategoryId = request.CategoryId,
            DirectorId = request.DirectorId
        };

        _context.Movies.Add(movie);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetMovieById),
            new { id = movie.Id },
            new
            {
                message = "Movie created successfully.",
                id = movie.Id
            });
    }

    // PUT: api/movie/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateMovie(
        int id, MovieRequestDto request)
    {
        var movie = await _context.Movies.FindAsync(id);

        if (movie == null)
        {
            return NotFound(new { message = "Movie not found." });
        }

        bool categoryExists = await _context.Categories
            .AnyAsync(c => c.Id == request.CategoryId);

        bool directorExists = await _context.Directors
            .AnyAsync(d => d.Id == request.DirectorId);

        if (!categoryExists || !directorExists)
        {
            return BadRequest(new
            {
                message = "Invalid CategoryId or DirectorId."
            });
        }

        movie.Title = request.Title;
        movie.Description = request.Description;
        movie.Duration = request.Duration;
        movie.ReleaseDate = request.ReleaseDate;
        movie.Poster = request.Poster;
        movie.TrailerUrl = request.TrailerUrl;
        movie.Rating = request.Rating;
        movie.CategoryId = request.CategoryId;
        movie.DirectorId = request.DirectorId;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Movie updated successfully." });
    }

    // DELETE: api/movies/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteMovie(int id)
    {
        var movie = await _context.Movies.FindAsync(id);

        if (movie == null)
            return NotFound(new { message = "Movie not found." });

        _context.Movies.Remove(movie);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Movie deleted successfully." });
    }
}