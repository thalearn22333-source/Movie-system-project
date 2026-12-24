using System;
using System.Collections.Generic;

namespace MovieManagementAPI.Models;

public partial class Cinema
{
    public int Id { get; set; }

    public string CinemaName { get; set; } = null!;

    public string? Location { get; set; }

    public string? Phone { get; set; }

    public virtual ICollection<CinemaRoom> CinemaRooms { get; set; } = new List<CinemaRoom>();
}
