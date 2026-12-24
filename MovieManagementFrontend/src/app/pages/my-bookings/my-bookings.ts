import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Booking } from '../../models/booking';
import { BookingService } from '../../services/booking';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { NgClass } from '@angular/common';
import { Seat } from '../../models/seat';
import { SeatService } from '../../services/seat';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-my-bookings',
  imports: [DatePipe, CurrencyPipe, NgClass, RouterLink],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css',
})
export class MyBookings implements OnInit {
  bookings: Booking[] = [];
  isLoading = false;
  errorMessage = '';
  seats: Seat[] = [];
  successMessage = '';
  isCancelling = false;
  isCancelDialogOpen = false;
  selectedBookingId: number | null = null;

  constructor(
    private bookingService: BookingService,
    private seatService: SeatService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadBookings();
    this.loadSeats();
  }
  loadSeats(): void {
    this.seatService.getSeats().subscribe({
      next: (data) => {
        this.seats = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
      },
    });
  }
  getSeatNumbers(seatIds: number[]): string {
    return seatIds
      .map((id) => {
        const seat = this.seats.find((s) => s.id === id);
        return seat ? seat.seatNumber : `#${id}`;
      })
      .join(', ');
  }
  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-500/20 text-yellow-400';

      case 'Confirmed':
        return 'bg-green-500/20 text-green-400';

      case 'Cancelled':
        return 'bg-red-500/20 text-red-400';

      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  }

  loadBookings(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.bookingService.getBookings().subscribe({
      next: (data) => {
        this.bookings = data;
        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.errorMessage = 'Unable to load bookings.';
        this.isLoading = false;

        this.cdr.detectChanges();
      },
    });
  }
  cancelBooking(bookingId: number): void {
    this.selectedBookingId = bookingId;
    this.isCancelDialogOpen = true;
  }

  confirmCancelBooking(): void {
    if (this.selectedBookingId === null) {
      return;
    }

    const bookingId = this.selectedBookingId;
    this.isCancelling = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.bookingService.cancelBooking(bookingId).subscribe({
      next: (response) => {
        this.successMessage =
          typeof response === 'string' ? response : 'Booking cancelled successfully.';
        this.isCancelDialogOpen = false;
        this.selectedBookingId = null;
        this.isCancelling = false;
        this.loadBookings();
      },

      error: (error) => {
        this.errorMessage =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message || 'Unable to cancel booking.';
        this.isCancelDialogOpen = false;
        this.selectedBookingId = null;
        this.isCancelling = false;
        this.cdr.detectChanges();
      },
    });
  }

  closeCancelDialog(): void {
    if (!this.isCancelling) {
      this.isCancelDialogOpen = false;
      this.selectedBookingId = null;
    }
  }
}
