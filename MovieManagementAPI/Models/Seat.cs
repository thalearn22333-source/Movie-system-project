using System;
using System.Collections.Generic;

namespace MovieManagementAPI.Models;

public partial class Seat
{
    public int Id { get; set; }

    public string SeatNumber { get; set; } = null!;

    public string? SeatType { get; set; }

    public int RoomId { get; set; }

    public virtual ICollection<BookingDetail> BookingDetails { get; set; } = new List<BookingDetail>();

    public virtual CinemaRoom Room { get; set; } = null!;
}
