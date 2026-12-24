import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CinemaRoom } from '../../models/cinema-room';
import { Cinema } from '../../models/cinema';
import { CinemaRoomService } from '../../services/cinema-room';
import { CinemaService } from '../../services/cinema';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-admin-cinema-rooms',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-cinema-rooms.html',
  styleUrl: './admin-cinema-rooms.css',
})
export class AdminCinemaRooms implements OnInit {
  private cinemaRoomService = inject(CinemaRoomService);
  private cinemaService = inject(CinemaService);
  private cdr = inject(ChangeDetectorRef);

  cinemaRooms: CinemaRoom[] = [];
  cinemas: Cinema[] = [];

  loading = true;
  errorMessage = '';
  loadErrorMessage = '';
  successMessage = '';
  isSubmitting = false;
  searchTerm = '';
  cinemaFilter = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDrawerOpen = false;

  isEditMode = false;
  selectedRoomId: number | null = null;

  roomForm = {
    roomName: '',
    cinemaId: 0,
  };

  ngOnInit(): void {
    this.loadCinemaRooms();
    this.loadCinemas();
  }

  // Load all cinema rooms
  loadCinemaRooms(): void {
    this.loading = true;
    this.loadErrorMessage = '';

    this.cinemaRoomService.getCinemaRooms().subscribe({
      next: (data) => {
        this.cinemaRooms = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading cinema rooms:', error);
        this.loadErrorMessage = 'Unable to load cinema rooms.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get filteredCinemaRooms(): CinemaRoom[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.cinemaRooms.filter((room) => {
      const matchesSearch =
        !search ||
        room.roomName.toLowerCase().includes(search) ||
        (room.cinemaName || '').toLowerCase().includes(search);
      const matchesCinema =
        !this.cinemaFilter ||
        (room.cinemaName || '').toLowerCase() === this.cinemaFilter.toLowerCase();

      return matchesSearch && matchesCinema;
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredCinemaRooms.length / this.pageSize));
  }

  get paginatedCinemaRooms(): CinemaRoom[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredCinemaRooms.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredCinemaRooms.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredCinemaRooms.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedRoomId = null;
    this.errorMessage = '';
    this.roomForm = {
      roomName: '',
      cinemaId: 0,
    };
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    if (!this.isSubmitting) {
      this.cancelEdit();
    }
  }

  // Load cinemas for dropdown
  loadCinemas(): void {
    this.cinemaService.getCinemas().subscribe({
      next: (data) => {
        this.cinemas = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading cinemas:', error);
        this.cdr.detectChanges();
      },
    });
  }
  addCinemaRoom(): void {
    if (!this.roomForm.roomName.trim()) {
      this.errorMessage = 'Room name is required.';
      return;
    }

    if (!this.roomForm.cinemaId) {
      this.errorMessage = 'Please select a cinema.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      roomName: this.roomForm.roomName,
      cinemaId: Number(this.roomForm.cinemaId),
    };

    this.cinemaRoomService.createCinemaRoom(request).subscribe({
      next: () => {
        this.successMessage = 'Cinema room created successfully!';

        this.roomForm = {
          roomName: '',
          cinemaId: 0,
        };

        this.isDrawerOpen = false;
        this.isEditMode = false;
        this.selectedRoomId = null;
        this.currentPage = 1;
        this.loadCinemaRooms();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating cinema room:', error);

        this.errorMessage = error.error?.message || 'Unable to create cinema room.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  editCinemaRoom(room: CinemaRoom): void {
    this.isEditMode = true;
    this.selectedRoomId = room.id;
    this.isDrawerOpen = true;

    this.roomForm = {
      roomName: room.roomName,
      cinemaId: room.cinemaId,
    };

    this.successMessage = '';
    this.errorMessage = '';
  }
  updateCinemaRoom(): void {
    if (!this.roomForm.roomName.trim()) {
      this.errorMessage = 'Room name is required.';
      return;
    }

    if (!this.roomForm.cinemaId) {
      this.errorMessage = 'Please select a cinema.';
      return;
    }

    if (this.selectedRoomId === null) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      roomName: this.roomForm.roomName,
      cinemaId: Number(this.roomForm.cinemaId),
    };

    this.cinemaRoomService.updateCinemaRoom(this.selectedRoomId, request).subscribe({
      next: () => {
        this.cancelEdit();

        this.successMessage = 'Cinema room updated successfully!';
        this.loadCinemaRooms();

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error updating cinema room:', error);

        this.errorMessage =
          error.status === 400
            ? 'Selected cinema does not exist.'
            : 'Unable to update cinema room.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedRoomId = null;
    this.isDrawerOpen = false;

    this.roomForm = {
      roomName: '',
      cinemaId: 0,
    };

    this.errorMessage = '';
    this.successMessage = '';
  }
  deleteCinemaRoom(id: number): void {
    const confirmed = window.confirm('Are you sure you want to delete this cinema room?');

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.cinemaRoomService.deleteCinemaRoom(id).subscribe({
      next: () => {
        this.successMessage = 'Cinema room deleted successfully!';
        this.loadCinemaRooms();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting cinema room:', error);

        if (error.status === 409) {
          this.errorMessage = 'Cannot delete this room because it has seats or showtimes.';
        } else {
          this.errorMessage = 'Unable to delete cinema room.';
        }

        this.cdr.detectChanges();
      },
    });
  }
}
