import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Seat } from '../../models/seat';
import { CinemaRoom } from '../../models/cinema-room';

import { SeatService } from '../../services/seat';
import { CinemaRoomService } from '../../services/cinema-room';
@Component({
  selector: 'app-admin-seats',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-seats.html',
  styleUrl: './admin-seats.css',
})
export class AdminSeats implements OnInit {
  private seatService = inject(SeatService);
  private cinemaRoomService = inject(CinemaRoomService);
  private cdr = inject(ChangeDetectorRef);

  seats: Seat[] = [];
  cinemaRooms: CinemaRoom[] = [];

  loading = true;
  errorMessage = '';
  loadErrorMessage = '';
  successMessage = '';
  searchTerm = '';
  roomFilter = '';
  typeFilter = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDrawerOpen = false;

  isSubmitting = false;
  isEditMode = false;
  selectedSeatId: number | null = null;

  seatForm = {
    seatNumber: '',
    seatType: 'Standard',
    roomId: 0,
  };

  ngOnInit(): void {
    this.loadSeats();
    this.loadCinemaRooms();
  }
  loadSeats(): void {
    this.loading = true;
    this.loadErrorMessage = '';

    this.seatService.getSeats().subscribe({
      next: (data) => {
        this.seats = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading seats:', error);
        this.loadErrorMessage = 'Unable to load seats.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get filteredSeats(): Seat[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.seats.filter((seat) => {
      const matchesSearch =
        !search ||
        seat.seatNumber.toLowerCase().includes(search) ||
        (seat.roomName || '').toLowerCase().includes(search) ||
        (seat.cinemaName || '').toLowerCase().includes(search);
      const matchesRoom = !this.roomFilter || seat.roomId.toString() === this.roomFilter;
      const matchesType =
        !this.typeFilter || seat.seatType.toLowerCase() === this.typeFilter.toLowerCase();

      return matchesSearch && matchesRoom && matchesType;
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredSeats.length / this.pageSize));
  }

  get paginatedSeats(): Seat[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredSeats.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredSeats.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredSeats.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedSeatId = null;
    this.errorMessage = '';
    this.seatForm = {
      seatNumber: '',
      seatType: 'Standard',
      roomId: 0,
    };
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    if (!this.isSubmitting) {
      this.cancelEdit();
    }
  }

  loadCinemaRooms(): void {
    this.cinemaRoomService.getCinemaRooms().subscribe({
      next: (data) => {
        this.cinemaRooms = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading cinema rooms:', error);
        this.errorMessage = 'Unable to load cinema rooms.';
        this.cdr.detectChanges();
      },
    });
  }
  addSeat(): void {
    if (
      !this.seatForm.seatNumber.trim() ||
      !this.seatForm.seatType.trim() ||
      this.seatForm.roomId === 0
    ) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.seatService.createSeat(this.seatForm).subscribe({
      next: () => {
        this.successMessage = 'Seat created successfully!';

        this.seatForm = {
          seatNumber: '',
          seatType: 'Standard',
          roomId: 0,
        };

        this.isDrawerOpen = false;
        this.isEditMode = false;
        this.selectedSeatId = null;
        this.currentPage = 1;
        this.loadSeats();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating seat:', error);

        this.errorMessage = error.error || 'Unable to create seat.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  editSeat(seat: Seat): void {
    this.isEditMode = true;
    this.selectedSeatId = seat.id;
    this.isDrawerOpen = true;

    this.seatForm = {
      seatNumber: seat.seatNumber,
      seatType: seat.seatType,
      roomId: seat.roomId,
    };

    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.detectChanges();
  }
  updateSeat(): void {
    if (this.selectedSeatId === null) {
      return;
    }

    if (
      !this.seatForm.seatNumber.trim() ||
      !this.seatForm.seatType.trim() ||
      this.seatForm.roomId === 0
    ) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.seatService.updateSeat(this.selectedSeatId, this.seatForm).subscribe({
      next: () => {
        this.cancelEdit();

        this.successMessage = 'Seat updated successfully!';

        this.loadSeats();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error updating seat:', error);

        this.errorMessage = error.error || 'Unable to update seat.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedSeatId = null;
    this.isDrawerOpen = false;

    this.seatForm = {
      seatNumber: '',
      seatType: 'Standard',
      roomId: 0,
    };

    this.errorMessage = '';
    this.successMessage = '';
  }
  deleteSeat(id: number): void {
    const confirmed = window.confirm('Are you sure you want to delete this seat?');

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.seatService.deleteSeat(id).subscribe({
      next: () => {
        this.successMessage = 'Seat deleted successfully!';
        this.loadSeats();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting seat:', error);

        if (error.status === 409) {
          this.errorMessage = 'Cannot delete this seat because it has booking records.';
        } else {
          this.errorMessage = 'Unable to delete seat.';
        }

        this.cdr.detectChanges();
      },
    });
  }
}
