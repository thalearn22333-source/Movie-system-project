using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MovieManagementAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestAuthorizationController : ControllerBase
{
    [Authorize(Roles = "Admin")]
    [HttpGet("admin")]
    public IActionResult AdminOnly()
    {
        return Ok("Welcome Admin!");
    }

    [Authorize(Roles = "Admin,Staff")]
    [HttpGet("staff")]
    public IActionResult StaffOnly()
    {
        return Ok("Welcome Admin or Staff!");
    }

    [Authorize]
    [HttpGet("user")]
    public IActionResult UserOnly()
    {
        return Ok("Welcome authenticated user!");
    }
}