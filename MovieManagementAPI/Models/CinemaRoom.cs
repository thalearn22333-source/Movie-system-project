using System;
using System.Collections.Generic;

namespace MovieManagementAPI.Models;

public partial class CinemaRoom
{
    public int Id { get; set; }

    public string RoomName { get; set; } = null!;

    public int CinemaId { get; set; }

    public virtual Cinema Cinema { get; set; } = null!;

    public virtual ICollection<Seat> Seats { get; set; } = new List<Seat>();

    public virtual ICollection<Showtime> Showtimes { get; set; } = new List<Showtime>();
}
