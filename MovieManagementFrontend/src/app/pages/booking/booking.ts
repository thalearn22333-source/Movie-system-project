import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Seat } from '../../models/seat';
import { SeatService } from '../../services/seat';
import { Showtime } from '../../models/showtime';
import { ShowtimeService } from '../../services/showtime';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { BookingRequest } from '../../models/booking-request';
import { AuthSessionService } from '../../services/auth-session';
@Component({
  selector: 'app-booking',
  imports: [DatePipe, CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
})
export class Booking implements OnInit {
  isBooking = false;
  bookingMessage = '';
  showtimes: Showtime[] = [];
  seats: Seat[] = [];
  selectedSeats: Seat[] = [];
  selectedShowtime: Showtime | null = null;
  isLoading = false;
  errorMessage = '';
  isLoadingSeats = false;
  seatLoadError = '';
  isBookingConfirmed = false;
  isReviewOpen = false;
  selectedMovieId: number | undefined;
  selectedCinema = '';
  selectedDate = '';
  returnMovieId: number | undefined;
  isLoggedIn = false;
  fullName = '';
  role = '';
  mobileMenuOpen = false;
  private seatLoadRequest = 0;

  constructor(
    private showtimeService: ShowtimeService,
    private seatService: SeatService,
    private bookingService: BookingService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private authSession: AuthSessionService,
  ) {}

  checkLogin(): void {
    this.isLoggedIn = this.authSession.isAuthenticated();
    if (!this.isLoggedIn) {
      this.authSession.clear();
    }
    this.fullName = localStorage.getItem('fullName') || '';
    this.role = localStorage.getItem('role') || '';
  }

  logout(): void {
    this.authSession.clear();
    this.checkLogin();
    this.mobileMenuOpen = false;
    this.router.navigate(['/']);
  }

  get filteredShowtimes(): Showtime[] {
    return this.showtimes.filter((showtime) => {
      const matchesMovie =
        this.selectedMovieId === undefined || showtime.movieId === this.selectedMovieId;
      const matchesCinema =
        !this.selectedCinema || showtime.cinemaName === this.selectedCinema;
      const matchesDate =
        !this.selectedDate ||
        this.dateKey(showtime.startTime) === this.selectedDate;
      return matchesMovie && matchesCinema && matchesDate;
    });
  }

  get movies(): { id: number; title: string }[] {
    const unique = new Map<number, string>();
    for (const showtime of this.showtimes) {
      unique.set(showtime.movieId, showtime.movieTitle);
    }
    return [...unique.entries()]
      .map(([id, title]) => ({ id, title }))
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  get cinemas(): string[] {
    return [...new Set(this.showtimes.map((showtime) => showtime.cinemaName))]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }

  get dates(): string[] {
    return [...new Set(this.showtimes.map((showtime) => this.dateKey(showtime.startTime)))]
      .filter(Boolean)
      .sort();
  }

  dateKey(date: string): string {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) {
      return '';
    }
    const year = value.getFullYear();
    const month = `${value.getMonth() + 1}`.padStart(2, '0');
    const day = `${value.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  selectShowtime(showtime: Showtime): void {
    if (this.isBooking) {
      return;
    }

    this.selectedShowtime = showtime;
    this.selectedSeats = [];
    this.seats = [];
    this.bookingMessage = '';
    this.isBookingConfirmed = false;
    this.loadSeats(showtime.roomId);
  }
  toggleSeat(seat: Seat): void {
    if (this.isSeatUnavailable(seat)) {
      return;
    }

    const index = this.selectedSeats.findIndex((s) => s.id === seat.id);

    if (index > -1) {
      this.selectedSeats.splice(index, 1);
    } else {
      this.selectedSeats.push(seat);
    }
    this.isBookingConfirmed = false;
  }

  isSeatUnavailable(seat: Seat): boolean {
    return seat.isOccupied === true || seat.isAvailable === false;
  }

  get seatRows(): { row: string; seats: Seat[] }[] {
    const groups = new Map<string, Seat[]>();

    for (const seat of this.seats) {
      const row = seat.seatNumber.match(/^[A-Za-z]+/)?.[0]?.toUpperCase() || 'Other';
      groups.set(row, [...(groups.get(row) || []), seat]);
    }

    return [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([row, seats]) => ({
        row,
        seats: [...seats].sort((a, b) =>
          a.seatNumber.localeCompare(b.seatNumber, undefined, { numeric: true }),
        ),
      }));
  }

  get selectedSeatNumbers(): string {
    return this.selectedSeats
      .map((seat) => seat.seatNumber)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .join(', ');
  }

  createBooking(): void {
    if (!this.selectedShowtime) {
      this.bookingMessage = 'Please select a showtime.';
      return;
    }

    if (this.selectedSeats.length === 0) {
      this.bookingMessage = 'Please select at least one seat.';
      return;
    }

    this.isReviewOpen = true;
  }

  confirmBooking(): void {
    if (!this.selectedShowtime || this.selectedSeats.length === 0) {
      this.isReviewOpen = false;
      this.bookingMessage = 'Please select a showtime and at least one seat.';
      return;
    }

    this.isBookingConfirmed = true;
    const request: BookingRequest = {
      showtimeId: this.selectedShowtime.id,
      seatIds: this.selectedSeats.map((seat) => seat.id),
    };

    this.isBooking = true;

    this.bookingService.createBooking(request).subscribe({
      next: (response) => {
        this.isBooking = false;
        this.isReviewOpen = false;
        this.bookingMessage = 'Booking created successfully!';
        this.router.navigate(['/my-bookings']);
      },

      error: (error) => {
        this.isBooking = false;
        this.isReviewOpen = false;

        console.error('Booking error:', error);

        this.bookingMessage = error.error?.message || 'Unable to create booking.';

        this.cdr.detectChanges();
      },
    });
  }
  loadSeats(roomId: number): void {
    const requestId = ++this.seatLoadRequest;
    this.isLoadingSeats = true;
    this.seatLoadError = '';

    this.seatService.getSeats().subscribe({
      next: (data) => {
        if (requestId !== this.seatLoadRequest) {
          return;
        }

        this.seats = data.filter((seat) => seat.roomId === roomId);
        this.selectedSeats = [];
        this.isLoadingSeats = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        if (requestId !== this.seatLoadRequest) {
          return;
        }

        this.seats = [];
        this.isLoadingSeats = false;
        this.seatLoadError = 'Unable to load seats for this showtime.';
        this.cdr.detectChanges();
        console.error(error);
      },
    });
  }
  ngOnInit(): void {
    this.checkLogin();
    this.loadShowtimes();
  }

  loadShowtimes(): void {
    this.isLoading = true;

    this.showtimeService.getShowtimes().subscribe({
      next: (data) => {
        this.showtimes = data;
        const movieId = Number(this.route.snapshot.queryParamMap.get('movieId'));
        if (Number.isInteger(movieId) && data.some((showtime) => showtime.movieId === movieId)) {
          this.selectedMovieId = movieId;
          this.returnMovieId = movieId;
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = 'Unable to load showtimes.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  goBack(): void {
    if (this.returnMovieId) {
      this.router.navigate(['/movies', this.returnMovieId]);
      return;
    }

    this.router.navigate(['/']);
  }
}
