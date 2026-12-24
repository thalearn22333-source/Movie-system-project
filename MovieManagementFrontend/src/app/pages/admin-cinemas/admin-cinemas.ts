import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Cinema } from '../../models/cinema';
import { CinemaService } from '../../services/cinema';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-admin-cinemas',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-cinemas.html',
  styleUrl: './admin-cinemas.css',
})
export class AdminCinemas implements OnInit {
  private cinemaService = inject(CinemaService);
  private cdr = inject(ChangeDetectorRef);

  cinemas: Cinema[] = [];
  loading = true;
  errorMessage = '';
  loadErrorMessage = '';
  successMessage = '';
  isSubmitting = false;
  searchTerm = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDrawerOpen = false;

  isEditMode = false;
  selectedCinemaId: number | null = null;

  cinemaForm = {
    cinemaName: '',
    location: '',
    phone: '',
  };
  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedCinemaId = null;
    this.isDrawerOpen = false;

    this.cinemaForm = {
      cinemaName: '',
      location: '',
      phone: '',
    };

    this.errorMessage = '';
    this.successMessage = '';
  }

  ngOnInit(): void {
    this.loadCinemas();
  }

  loadCinemas(): void {
    this.loading = true;
    this.loadErrorMessage = '';

    this.cinemaService.getCinemas().subscribe({
      next: (data) => {
        this.cinemas = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading cinemas:', error);
        this.loadErrorMessage = 'Unable to load cinemas.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get filteredCinemas(): Cinema[] {
    const search = this.searchTerm.trim().toLowerCase();
    if (!search) {
      return [...this.cinemas];
    }

    return this.cinemas.filter(
      (cinema) =>
        cinema.cinemaName.toLowerCase().includes(search) ||
        (cinema.location || '').toLowerCase().includes(search) ||
        (cinema.phone || '').toLowerCase().includes(search),
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredCinemas.length / this.pageSize));
  }

  get paginatedCinemas(): Cinema[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredCinemas.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredCinemas.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredCinemas.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedCinemaId = null;
    this.errorMessage = '';
    this.cinemaForm = {
      cinemaName: '',
      location: '',
      phone: '',
    };
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    if (!this.isSubmitting) {
      this.cancelEdit();
    }
  }

  addCinema(): void {
    if (!this.cinemaForm.cinemaName.trim()) {
      this.errorMessage = 'Cinema name is required.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      cinemaName: this.cinemaForm.cinemaName,
      location: this.cinemaForm.location || null,
      phone: this.cinemaForm.phone || null,
    };

    this.cinemaService.createCinema(request).subscribe({
      next: () => {
        this.successMessage = 'Cinema created successfully!';

        this.cinemaForm = {
          cinemaName: '',
          location: '',
          phone: '',
        };

        this.isDrawerOpen = false;
        this.isEditMode = false;
        this.selectedCinemaId = null;
        this.currentPage = 1;
        this.loadCinemas();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating cinema:', error);
        this.errorMessage = error.error?.message || 'Unable to create cinema.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  editCinema(cinema: Cinema): void {
    this.isEditMode = true;
    this.selectedCinemaId = cinema.id;
    this.isDrawerOpen = true;

    this.cinemaForm = {
      cinemaName: cinema.cinemaName,
      location: cinema.location || '',
      phone: cinema.phone || '',
    };

    this.successMessage = '';
    this.errorMessage = '';
  }
  updateCinema(): void {
    if (!this.cinemaForm.cinemaName.trim()) {
      this.errorMessage = 'Cinema name is required.';
      return;
    }

    if (this.selectedCinemaId === null) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      cinemaName: this.cinemaForm.cinemaName,
      location: this.cinemaForm.location || null,
      phone: this.cinemaForm.phone || null,
    };

    this.cinemaService.updateCinema(this.selectedCinemaId, request).subscribe({
      next: () => {
        this.cancelEdit();

        this.successMessage = 'Cinema updated successfully!';
        this.loadCinemas();

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error updating cinema:', error);
        this.errorMessage = 'Unable to update cinema.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  deleteCinema(id: number): void {
    const confirmed = window.confirm('Are you sure you want to delete this cinema?');

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.cinemaService.deleteCinema(id).subscribe({
      next: () => {
        this.successMessage = 'Cinema deleted successfully!';
        this.loadCinemas();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting cinema:', error);

        if (error.status === 409) {
          this.errorMessage = 'Cannot delete this cinema because it has cinema rooms.';
        } else {
          this.errorMessage = 'Unable to delete cinema.';
        }

        this.cdr.detectChanges();
      },
    });
  }
}
