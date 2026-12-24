using System;
using System.Collections.Generic;

namespace MovieManagementAPI.Models;

public partial class Movie
{
    public int Id { get; set; }

    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public int Duration { get; set; }

    public DateOnly? ReleaseDate { get; set; }

    public string? Poster { get; set; }

    public string? TrailerUrl { get; set; }

    public decimal? Rating { get; set; }

    public int CategoryId { get; set; }

    public int DirectorId { get; set; }

    public virtual Category Category { get; set; } = null!;

    public virtual Director Director { get; set; } = null!;

    public virtual ICollection<Review> Reviews { get; set; } = new List<Review>();

    public virtual ICollection<Showtime> Showtimes { get; set; } = new List<Showtime>();

    public virtual ICollection<Actor> Actors { get; set; } = new List<Actor>();
    
}

