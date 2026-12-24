import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Showtime } from '../../models/showtime';
import { Movie } from '../../models/movie';
import { CinemaRoom } from '../../models/cinema-room';

import { ShowtimeService } from '../../services/showtime';
import { MovieService } from '../../services/movie.service';
import { CinemaRoomService } from '../../services/cinema-room';

@Component({
  selector: 'app-admin-showtimes',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-showtimes.html',
  styleUrl: './admin-showtimes.css',
})
export class AdminShowtimes implements OnInit {
  private showtimeService = inject(ShowtimeService);
  private movieService = inject(MovieService);
  private cinemaRoomService = inject(CinemaRoomService);
  private cdr = inject(ChangeDetectorRef);

  showtimes: Showtime[] = [];
  movies: Movie[] = [];
  cinemaRooms: CinemaRoom[] = [];

  loading = false;
  isSubmitting = false;

  errorMessage = '';
  successMessage = '';
  loadErrorMessage = '';
  searchTerm = '';
  movieFilter = '';
  roomFilter = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDrawerOpen = false;

  isEditMode = false;
  selectedShowtimeId = 0;

  showtimeForm = {
    movieId: 0,
    roomId: 0,
    startTime: '',
    endTime: '',
    price: 5,
  };

  ngOnInit(): void {
    this.loadShowtimes();
    this.loadMovies();
    this.loadCinemaRooms();
  }

  loadShowtimes(): void {
    this.loading = true;
    this.loadErrorMessage = '';

    this.showtimeService.getShowtimes().subscribe({
      next: (data) => {
        this.showtimes = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loadErrorMessage = 'Failed to load showtimes.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get filteredShowtimes(): Showtime[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.showtimes.filter((showtime) => {
      const matchesSearch =
        !search ||
        showtime.movieTitle.toLowerCase().includes(search) ||
        showtime.cinemaName.toLowerCase().includes(search) ||
        showtime.roomName.toLowerCase().includes(search);
      const matchesMovie =
        !this.movieFilter ||
        showtime.movieId.toString() === this.movieFilter;
      const matchesRoom =
        !this.roomFilter ||
        showtime.roomId.toString() === this.roomFilter;

      return matchesSearch && matchesMovie && matchesRoom;
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredShowtimes.length / this.pageSize));
  }

  get paginatedShowtimes(): Showtime[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredShowtimes.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredShowtimes.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredShowtimes.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedShowtimeId = 0;
    this.errorMessage = '';
    this.resetForm();
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    if (!this.isSubmitting) {
      this.cancelEdit();
    }
  }

  loadMovies(): void {
    this.movieService.getMovies().subscribe({
      next: (data) => {
        this.movies = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load movies.';
        this.cdr.detectChanges();
      },
    });
  }

  loadCinemaRooms(): void {
    this.cinemaRoomService.getCinemaRooms().subscribe({
      next: (data) => {
        this.cinemaRooms = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load cinema rooms.';
        this.cdr.detectChanges();
      },
    });
  }
  addShowtime(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.showtimeForm.movieId ||
      !this.showtimeForm.roomId ||
      !this.showtimeForm.startTime ||
      !this.showtimeForm.endTime ||
      this.showtimeForm.price <= 0
    ) {
      this.errorMessage = 'Please fill in all fields correctly.';
      return;
    }

    if (new Date(this.showtimeForm.endTime) <= new Date(this.showtimeForm.startTime)) {
      this.errorMessage = 'End time must be after start time.';
      return;
    }

    const request = {
      movieId: Number(this.showtimeForm.movieId),
      roomId: Number(this.showtimeForm.roomId),
      startTime: this.showtimeForm.startTime,
      endTime: this.showtimeForm.endTime,
      price: Number(this.showtimeForm.price),
    };

    this.isSubmitting = true;

    this.showtimeService.createShowtime(request).subscribe({
      next: () => {
        this.successMessage = 'Showtime created successfully!';
        this.resetForm();
        this.isDrawerOpen = false;
        this.currentPage = 1;
        this.loadShowtimes();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = error.error || 'Failed to create showtime.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }

  resetForm(): void {
    this.showtimeForm = {
      movieId: 0,
      roomId: 0,
      startTime: '',
      endTime: '',
      price: 5,
    };
  }
  editShowtime(showtime: Showtime): void {
    this.isEditMode = true;
    this.selectedShowtimeId = showtime.id;
    this.isDrawerOpen = true;

    this.errorMessage = '';
    this.successMessage = '';

    this.showtimeForm = {
      movieId: showtime.movieId,
      roomId: showtime.roomId,
      startTime: this.formatDateTime(showtime.startTime),
      endTime: this.formatDateTime(showtime.endTime),
      price: showtime.price,
    };

  }

  formatDateTime(date: string): string {
    const value = new Date(date);

    const timezoneOffset = value.getTimezoneOffset() * 60000;

    return new Date(value.getTime() - timezoneOffset).toISOString().slice(0, 16);
  }

  updateShowtime(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.showtimeForm.movieId ||
      !this.showtimeForm.roomId ||
      !this.showtimeForm.startTime ||
      !this.showtimeForm.endTime ||
      this.showtimeForm.price <= 0
    ) {
      this.errorMessage = 'Please fill in all fields correctly.';
      return;
    }

    if (new Date(this.showtimeForm.endTime) <= new Date(this.showtimeForm.startTime)) {
      this.errorMessage = 'End time must be after start time.';
      return;
    }

    const request = {
      movieId: Number(this.showtimeForm.movieId),
      roomId: Number(this.showtimeForm.roomId),
      startTime: this.showtimeForm.startTime,
      endTime: this.showtimeForm.endTime,
      price: Number(this.showtimeForm.price),
    };

    this.isSubmitting = true;

    this.showtimeService.updateShowtime(this.selectedShowtimeId, request).subscribe({
      next: () => {
        this.successMessage = 'Showtime updated successfully!';
        this.isDrawerOpen = false;
        this.isEditMode = false;
        this.selectedShowtimeId = 0;
        this.resetForm();
        this.loadShowtimes();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = error.error || 'Failed to update showtime.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }

  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedShowtimeId = 0;
    this.isDrawerOpen = false;
    this.resetForm();
    this.errorMessage = '';
  }
  deleteShowtime(id: number): void {
    const confirmed = window.confirm('Are you sure you want to delete this showtime?');

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.showtimeService.deleteShowtime(id).subscribe({
      next: () => {
        this.successMessage = 'Showtime deleted successfully!';
        this.loadShowtimes();
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = error.error || 'Failed to delete showtime.';

        this.cdr.detectChanges();
      },
    });
  }
}
