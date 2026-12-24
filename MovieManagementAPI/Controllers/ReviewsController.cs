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
public class ReviewsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ReviewsController(ApplicationDbContext context)
    {
        _context = context;
    }
    // GET: api/reviews
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var reviews = await _context.Reviews
            .AsNoTracking()
            .Select(r => new ReviewResponseDto
            {
                Id = r.Id,
                UserId = r.UserId,
                UserName = r.User.FullName,
                MovieId = r.MovieId,
                MovieTitle = r.Movie.Title,
                Rating = r.Rating,
                Comment = r.Comment,
                CreatedAt = r.CreatedAt
            })
            .ToListAsync();

        return Ok(reviews);
    }

    // GET: api/reviews/{id}
    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id)
    {
        var review = await _context.Reviews
            .AsNoTracking()
            .Where(r => r.Id == id)
            .Select(r => new ReviewResponseDto
            {
                Id = r.Id,
                UserId = r.UserId,
                UserName = r.User.FullName,
                MovieId = r.MovieId,
                MovieTitle = r.Movie.Title,
                Rating = r.Rating,
                Comment = r.Comment,
                CreatedAt = r.CreatedAt
            })
            .FirstOrDefaultAsync();

        if (review == null)
            return NotFound("Review not found.");

        return Ok(review);
    }

    // POST: api/reviews
    [HttpPost]
    public async Task<IActionResult> Create(ReviewRequestDto request)
    {
        // Get logged-in user's ID from JWT
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(userIdValue, out var userId))
            return Unauthorized();

        // Check whether movie exists
        var movieExists = await _context.Movies
            .AnyAsync(m => m.Id == request.MovieId);

        if (!movieExists)
            return NotFound("Movie not found.");

        // Prevent duplicate reviews by the same user for the same movie
        var alreadyReviewed = await _context.Reviews
            .AnyAsync(r => r.UserId == userId &&
                           r.MovieId == request.MovieId);

        if (alreadyReviewed)
            return Conflict("You have already reviewed this movie.");

        var review = new Review
        {
            UserId = userId,
            MovieId = request.MovieId,
            Rating = request.Rating,
            Comment = request.Comment,
            CreatedAt = DateTime.Now
        };

        _context.Reviews.Add(review);
        await _context.SaveChangesAsync();

        var response = await _context.Reviews
            .Where(r => r.Id == review.Id)
            .Select(r => new ReviewResponseDto
            {
                Id = r.Id,
                UserId = r.UserId,
                UserName = r.User.FullName,
                MovieId = r.MovieId,
                MovieTitle = r.Movie.Title,
                Rating = r.Rating,
                Comment = r.Comment,
                CreatedAt = r.CreatedAt
            })
            .FirstAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = review.Id },
            response
        );
    }

    // PUT: api/reviews/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, ReviewRequestDto request)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(userIdValue, out var userId))
            return Unauthorized();

        var review = await _context.Reviews
            .FirstOrDefaultAsync(r => r.Id == id);

        if (review == null)
            return NotFound("Review not found.");

        bool isAdmin = User.IsInRole("Admin");

        if (!isAdmin && review.UserId != userId)
            return Forbid();

        var movieExists = await _context.Movies
            .AnyAsync(m => m.Id == request.MovieId);

        if (!movieExists)
            return NotFound("Movie not found.");

        // Prevent duplicate reviews for the new movie
        var duplicateReview = await _context.Reviews
            .AnyAsync(r =>
                r.UserId == review.UserId &&
                r.MovieId == request.MovieId &&
                r.Id != id);

        if (duplicateReview)
            return Conflict("You have already reviewed this movie.");

        review.MovieId = request.MovieId;
        review.Rating = request.Rating;
        review.Comment = request.Comment;

        await _context.SaveChangesAsync();

        return Ok("Review updated successfully.");
    }
    // DELETE: api/reviews/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(userIdValue, out var userId))
            return Unauthorized();

        var review = await _context.Reviews
            .FirstOrDefaultAsync(r => r.Id == id);

        if (review == null)
            return NotFound("Review not found.");

        bool isAdmin = User.IsInRole("Admin");

        if (!isAdmin && review.UserId != userId)
            return Forbid();

        _context.Reviews.Remove(review);

        await _context.SaveChangesAsync();

        return Ok("Review deleted successfully.");
    }
}