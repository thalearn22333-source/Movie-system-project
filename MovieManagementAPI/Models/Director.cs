using System;
using System.Collections.Generic;

namespace MovieManagementAPI.Models;

public partial class Director
{
    public int Id { get; set; }

    public string FullName { get; set; } = null!;

    public string? Gender { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public string? Nationality { get; set; }

    public virtual ICollection<Movie> Movies { get; set; } = new List<Movie>();
}
