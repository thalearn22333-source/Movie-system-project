using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MovieManagementAPI.Data;
using MovieManagementAPI.DTOs;
using MovieManagementAPI.Models;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoryController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public CategoryController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET: api/categories
    [HttpGet]
    public async Task<ActionResult<List<CategoryResponseDto>>> GetAll()
    {
        var categories = await _context.Categories
            .AsNoTracking()
            .Select(c => new CategoryResponseDto
            {
                Id = c.Id,
                CategoryName = c.CategoryName,
                Description = c.Description,
                MovieCount = c.Movies.Count()
            })
            .ToListAsync();

        return Ok(categories);
    }

    // GET: api/categories/1
    [HttpGet("{id}")]
    public async Task<ActionResult<CategoryResponseDto>> GetById(int id)
    {
        var category = await _context.Categories
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new CategoryResponseDto
            {
                Id = c.Id,
                CategoryName = c.CategoryName,
                Description = c.Description,
                MovieCount = c.Movies.Count()
            })
            .FirstOrDefaultAsync();

        if (category == null)
            return NotFound("Category not found.");

        return Ok(category);
    }

    // POST: api/categories
    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult> Create(CategoryRequestDto dto)
    {
        // Check duplicate category name
        var exists = await _context.Categories
            .AnyAsync(c => c.CategoryName == dto.CategoryName);

        if (exists)
            return Conflict("Category name already exists.");

        var category = new Category
        {
            CategoryName = dto.CategoryName,
            Description = dto.Description
        };

        _context.Categories.Add(category);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetById),
            new { id = category.Id },
            new CategoryResponseDto
            {
                Id = category.Id,
                CategoryName = category.CategoryName,
                Description = category.Description,
                MovieCount = 0
            }
        );
    }

    // PUT: api/categories/1
    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<ActionResult> Update(
     int id,
     CategoryRequestDto dto)
    {
        var category = await _context.Categories.FindAsync(id);

        if (category == null)
            return NotFound("Category not found.");

        // Check duplicate name, excluding the current category
        var exists = await _context.Categories
            .AnyAsync(c =>
                c.CategoryName == dto.CategoryName &&
                c.Id != id);

        if (exists)
            return Conflict("Category name already exists.");

        category.CategoryName = dto.CategoryName;
        category.Description = dto.Description;

        await _context.SaveChangesAsync();

        return Ok("Category updated successfully.");
    }

    // DELETE: api/categories/1
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var category = await _context.Categories.FindAsync(id);

        if (category == null)
            return NotFound("Category not found.");

        var hasMovies = await _context.Movies
            .AnyAsync(m => m.CategoryId == id);

        if (hasMovies)
            return Conflict("Cannot delete a category that has movies.");

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();

        return Ok("Category deleted successfully.");
    }
}