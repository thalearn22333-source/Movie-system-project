import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Booking } from '../../models/booking';
import { BookingService } from '../../services/booking';
import { DatePipe, CurrencyPipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin-bookings',
  imports: [DatePipe, CurrencyPipe, NgClass, RouterLink, FormsModule],
  templateUrl: './admin-bookings.html',
  styleUrl: './admin-bookings.css',
})
export class AdminBookings implements OnInit {
  bookings: Booking[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  searchTerm = '';
  statusFilter = '';
  currentPage = 1;
  readonly pageSize = 10;
  isCancelDialogOpen = false;
  selectedBookingId: number | null = null;
  isCancelling = false;
  isAdmin = false;

  constructor(
    private bookingService: BookingService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.getRole() === 'Admin';
    this.loadBookings();
  }

  loadBookings(): void {
    this.isLoading = true;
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
        console.error(error);
      },
    });
  }

  cancelBooking(id: number): void {
    this.selectedBookingId = id;
    this.isCancelDialogOpen = true;
  }

  confirmCancelBooking(): void {
    if (this.selectedBookingId === null) {
      return;
    }

    const id = this.selectedBookingId;
    this.isCancelling = true;
    this.bookingService.cancelBooking(id).subscribe({
      next: () => {
        this.successMessage = 'Booking cancelled successfully!';
        this.errorMessage = '';
        this.isCancelDialogOpen = false;
        this.selectedBookingId = null;
        this.isCancelling = false;
        this.loadBookings();
      },
      error: (error) => {
        this.errorMessage = error.error || 'Unable to cancel booking.';
        this.successMessage = '';
        this.isCancelling = false;
        this.isCancelDialogOpen = false;
        this.selectedBookingId = null;
        console.error(error);
      },
    });
  }

  closeCancelDialog(): void {
    if (!this.isCancelling) {
      this.isCancelDialogOpen = false;
      this.selectedBookingId = null;
    }
  }

  get filteredBookings(): Booking[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.bookings.filter((booking) => {
      const matchesStatus = !this.statusFilter || booking.status === this.statusFilter;
      const matchesSearch =
        !search ||
        booking.id.toString().includes(search) ||
        (booking.userName || '').toLowerCase().includes(search) ||
        (booking.movieTitle || '').toLowerCase().includes(search) ||
        (booking.cinemaName || '').toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredBookings.length / this.pageSize));
  }

  get paginatedBookings(): Booking[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredBookings.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredBookings.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredBookings.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  getSeatIds(booking: Booking): string {
    return booking.seatIds?.length ? booking.seatIds.join(', ') : 'N/A';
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
}
